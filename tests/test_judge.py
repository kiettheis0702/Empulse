import json
import pytest
from vidgen import judge
from vidgen.tts import TTSError


def test_judge_fallback_and_text_parts(monkeypatch):
    monkeypatch.setenv('GEMINI_API_KEY','test-key')
    calls=[]
    def request(url,*args,**kwargs):
        calls.append(url)
        if len(calls)==1: raise TTSError('model retired',status_code=404)
        return json.dumps({'candidates':[{'content':{'parts':[{'text':'hidden','thought':True},
                 {'text':'SCORE: 8/10'},{'text':'feedback'}]}}]}).encode()
    monkeypatch.setattr(judge,'_post_json',request)
    result=judge.ask([{'text':'test'}])
    assert result=='SCORE: 8/10\nfeedback' and result.model==judge.JUDGE_MODELS[1]
    assert len(calls)==2


def test_judge_does_not_try_models_after_auth_failure(monkeypatch):
    monkeypatch.setenv('GEMINI_API_KEY','test-key')
    calls=[]
    def request(*args,**kwargs):
        calls.append(1); raise TTSError('forbidden',status_code=403)
    monkeypatch.setattr(judge,'_post_json',request)
    with pytest.raises(judge.JudgeError,match='forbidden'): judge.ask([{'text':'test'}])
    assert len(calls)==1


def test_judge_empty_candidate_is_explicit_error(monkeypatch):
    monkeypatch.setenv('GEMINI_API_KEY','test-key')
    monkeypatch.setattr(judge,'_post_json',lambda *a,**k:b'{"candidates":[]}')
    with pytest.raises(judge.JudgeError,match='không có'): judge.ask([{'text':'test'}])

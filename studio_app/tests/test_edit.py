import json


def test_edit_contract(client, tmp_path, monkeypatch):
    url = "/v1/edit/sessions"
    assert client.get(url).status_code == 403
    client.get("/studio/")
    assert client.get(url, headers={"origin": "https://bad.example"}).status_code == 403
    state = client.app.state
    submitted = []
    def submit(kind, params, **kwargs):
        submitted.append((kind, params, kwargs))
        return {"id": "job"}
    monkeypatch.setattr(state.work_lane, "submit", submit)
    src = tmp_path / "Bài giảng.mp4"
    src.write_bytes(b"video")
    state.sources.remember("tep:a", src)
    monkeypatch.setattr(state.sources, "get", lambda ref: {"name": src.name})
    created = client.post(url, json={"source": "tep:a", "captions": True})
    assert created.status_code == 200, created.text
    assert submitted[0][2]["cost"] == "gpu"
    sid = created.json()["id"]
    path = url + "/" + sid
    assert client.get(path).json()["preparing"]
    assert client.get(url, params={"source": "tep:a"}).json()[0]["id"] == sid
    assert not client.get(url, params={"source": "tep:b"}).json()
    base = tmp_path / "work" / "edits" / sid
    project = {"title": "A", "source": str(src), "segments": [{"start": 0, "end": 3}]}
    doc = base / "edit-project.json"
    doc.write_text(json.dumps(project))
    data = client.get(path).json()
    assert data["project"]["source"] == "tep:a"
    assert str(tmp_path) not in str(data)
    body = dict(base=data["base"], project=data["project"])
    body["project"]["source"] = str(src)
    assert client.put(path, json=body).status_code == 404
    body["project"]["source"] = "tep:a"
    assert client.post(path + "/render", json=body).status_code == 200
    assert submitted[-1][1]["version"] == data["base"]
    project["title"] = "AI"
    doc.write_text(json.dumps(project))
    assert client.put(path, json=body).status_code == 409
    assert client.post(path + "/render", json=body).status_code == 409
    assert client.post(path + "/export", json={**body, "format": "xml"}).status_code == 409
    assert json.loads(doc.read_bytes())["title"] == "AI"
    assert client.get(path + "/media/bad").status_code == 404
    assert client.get(path + "/files/session.json").status_code == 404

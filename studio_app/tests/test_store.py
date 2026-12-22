from concurrent.futures import ThreadPoolExecutor

import pytest


@pytest.fixture
def store(tmp_path):
    from studio_app.store import Store
    db = Store(tmp_path / "chat.db")
    yield db
    db.close()


def test_concurrent_seq_and_replay(store):
    from studio_app.events import Event
    cid = store.create(engine="claude", mode="ask", model=None)["id"]
    with ThreadPoolExecutor(4) as pool:
        seq = sorted(pool.map(lambda i: store.append(cid, None, Event("notice", {"i": i})), range(200)))
    assert len(set(seq)) == 200
    assert [e["seq"] for e in store.events(cid, seq[99])] == seq[100:]


def test_idempotent_and_recover(store, tmp_path):
    from studio_app.store import Store
    cid = store.create(engine="claude", mode="ask", model=None)["id"]
    payload = {"client_id": "same", "text": "test"}
    with ThreadPoolExecutor(4) as pool:
        results = list(pool.map(lambda _: store.enqueue(cid, payload), range(8)))
    assert sum(fresh for _, fresh in results) == 1
    turn = store.start_next(cid)
    assert turn["turn_id"] == results[0][0]
    store.close()
    reopened = Store(tmp_path / "chat.db")
    try:
        assert reopened.get(cid)["status"] == "interrupted"
        end = reopened.events(cid)[-1]
        assert end["type"] == "turn_end" and end["data"]["status"] == "interrupted"
        assert end["turn_id"] == turn["turn_id"]
        assert reopened.enqueue(cid, payload) == (turn["turn_id"], False)
        assert reopened.start_next(cid) is None
    finally:
        reopened.close()


def test_live_text_coalesces(store, monkeypatch):
    from studio_app.events import Event
    cid = store.create(engine="claude", mode="auto", model=None)["id"]
    def text(s, final=False):
        return Event("text", {"message_id": "msg", "text": s, "final": final})
    monkeypatch.setattr("studio_app.store.monotonic", lambda: 1.)
    store.append(cid, "t", text("a"))
    store.append(cid, "t", text("ab"))
    assert store.snapshot(cid, 0)[-1]["data"]["text"] == "ab"
    assert len(store.events(cid)) == 1
    monkeypatch.setattr("studio_app.store.monotonic", lambda: 1.51)
    store.append(cid, "t", text("abc"))
    store.append(cid, "t", text("abcd", True))
    assert [e["data"]["text"] for e in store.events(cid)] == ["a", "abc", "abcd"]

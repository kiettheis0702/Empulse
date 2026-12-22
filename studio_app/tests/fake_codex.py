from fake_rpc import lost, read, replay, result, signed_in

while True:
    msg = read()
    method, params = msg["method"], msg["params"]
    if method == "initialize":
        result(msg)
    elif method == "initialized":
        continue
    elif method == "account/read":
        result(msg, account={"type": "chatgpt"} if signed_in else None)
    elif method == "model/list":
        result(msg, data=[dict(id="local-model")])
    elif method in ("thread/start", "thread/resume"):
        assert params["sandbox"] == "read-only" and params["approvalPolicy"] == "untrusted"
        if params.get("threadId") == "gone":
            lost(msg, "no rollout found for thread id gone")
        else:
            result(msg, thread=dict(id=params.get("threadId", "codex-id")),
                   sandbox=dict(type="readOnly"), approvalPolicy="untrusted")
    elif method == "turn/start":
        result(msg, turn=dict(id="turn"))
        replay("codex", msg, params["input"])
    else:
        raise AssertionError(method)

import os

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
    elif method == "config/read":
        result(msg, config=dict(mcp_servers=dict(mail=dict(command="mail"))))
    elif method == "mcpServerStatus/list":
        tools = dict(send={}) if os.environ.get("FAKE_EXTRA_TOOLS") else {}
        if params.get("cursor"):
            result(msg, data=[dict(name="mail", tools=tools)])
        else:
            result(msg, data=[dict(name="studio", tools=dict(show={}))], nextCursor="2")
    elif method == "model/list":
        if params.get("cursor"):
            result(msg, data=[dict(id="local-model", isDefault=True, supportedReasoningEfforts=[
                dict(reasoningEffort=e) for e in ("low", "high", "xhigh", "persistent", "ultra")])])
        else:
            result(msg, nextCursor="2", data=[
                dict(id="basic", supportedReasoningEfforts=[dict(reasoningEffort="medium")]),
                dict(id="hidden", hidden=True), dict(id="plain")])
    elif method in ("thread/start", "thread/resume"):
        assert params["config"]["mcp_servers"]["mail"] == dict(enabled=False)
        assert params["config"]["features"].items() >= dict(plugins=False, apps=False).items()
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

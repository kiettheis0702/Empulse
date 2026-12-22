import sys

from fake_rpc import lost, read, replay, result, signed_in

if "usage" in sys.argv:
    print('{"status":"SUCCESS"}' if signed_in else '{"status":"ERROR","response":"Please sign in"}')
    sys.exit()
if "models" in sys.argv:
    print("local-model\tLocal model")
    sys.exit()
while True:
    msg = read()
    method, params = msg["method"], msg["params"]
    if method == "initialize":
        result(msg, protocolVersion=1)
    elif method in ("session/new", "session/resume"):
        if not signed_in:
            lost(msg, "authentication required")
        elif params.get("sessionId") == "gone":
            lost(msg, "Failed to read session gone; retry, or load it with session/load")
        else:
            result(msg, sessionId=params.get("sessionId", "agy-id"))
    elif method in ("session/set_model", "session/set_mode"):
        result(msg)
    elif method == "session/prompt":
        replay("agy", msg, params["prompt"])
    else:
        raise AssertionError(method)

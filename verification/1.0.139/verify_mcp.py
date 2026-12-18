"""AIXSales loopback discovery only. Python 3.10+, no dependencies."""
import datetime
import getpass
import hashlib
import http.client
import json
from pathlib import Path
import re
import sys
import warnings

PROTOCOLS = ("2025-11-25", "2025-06-18", "2025-03-26")
LIMIT = 8 * 1024 * 1024


class CheckFailed(Exception):
    pass


def check(ok, reason):
    if not ok:
        raise CheckFailed(reason)


def probe(port, read_token):
    check(type(port) is int and 1024 <= port <= 65535, "invalid local port")
    headers = {"Content-Type": "application/json", "Accept": "application/json, text/event-stream"}
    trace = []

    def post(method, sequence=None, params=None, negative=False):
        check(method in ("initialize", "notifications/initialized", "tools/list"), "method denied")
        message = {"jsonrpc": "2.0", "method": method}
        if sequence is not None:
            message["id"] = sequence
        if params is not None:
            message["params"] = params
        conn = http.client.HTTPConnection("127.0.0.1", port, timeout=8)
        try:
            conn.request("POST", "/mcp", json.dumps(message).encode("utf-8"), headers)
            res = conn.getresponse()
            trace.append([method if not negative else "initialize_no_token", res.status])
            expected = 401 if negative else (202 if sequence is None else 200)
            check(res.status == expected, f"{method} HTTP {res.status}, expected {expected}")
            if negative:
                return
            if sequence is not None:
                check(res.headers.get_content_type() == "application/json",
                      "expected JSON, this probe does not handle SSE")
            raw = res.read(LIMIT + 1)
            check(len(raw) <= LIMIT, "response too large")
            if sequence is None:
                check(not raw, "notification must have an empty response")
                return
            body = json.loads(raw)
            check(isinstance(body, dict) and body.get("jsonrpc") == "2.0"
                  and type(body.get("id")) is int and body["id"] == sequence
                  and "error" not in body and isinstance(body.get("result"), dict),
                  method + " invalid JSON-RPC response or error")
            if method == "initialize":
                session = res.getheader("Mcp-Session-Id")
                if session is not None:
                    check(re.fullmatch(r"[!-~]+", session), "invalid session header")
                    headers["Mcp-Session-Id"] = session
            return body["result"]
        finally:
            conn.close()

    init = {"protocolVersion": PROTOCOLS[0], "capabilities": {},
            "clientInfo": {"name": "local-discovery-check", "version": "1.0"}}
    post("initialize", 0, init, negative=True)
    token = read_token()
    check(re.fullmatch(r"[!-~]+", token), "expected the token only, without Bearer")
    headers["Authorization"] = "Bearer " + token
    server = post("initialize", 1, init)
    protocol = server.get("protocolVersion")
    check(protocol in PROTOCOLS, "unsupported negotiated version")
    info = server.get("serverInfo")
    check(isinstance(info, dict) and info.get("name") == "aixsales-desktop", "unexpected server")
    check(isinstance(info.get("version"), str) and info["version"].strip(), "missing version")
    caps = server.get("capabilities")
    check(isinstance(caps, dict) and isinstance(caps.get("tools"), dict), "tools not advertised")
    headers["MCP-Protocol-Version"] = protocol
    post("notifications/initialized")
    tools, seen = {}, set()
    params = {}
    for page in range(1, 51):
        result = post("tools/list", page + 1, params)
        check(isinstance(result.get("tools"), list), "invalid list")
        for item in result["tools"]:
            check(isinstance(item, dict), "invalid tool entry")
            name, schema = item.get("name"), item.get("inputSchema")
            check(isinstance(name, str) and name.strip() and name not in tools,
                  "empty or duplicate tool name")
            check(isinstance(schema, dict) and schema.get("type") == "object",
                  "missing object inputSchema")
            tools[name] = schema
        if "nextCursor" not in result:
            break
        cursor = result["nextCursor"]
        check(isinstance(cursor, str) and cursor and cursor not in seen, "bad cursor")
        seen.add(cursor)
        params = {"cursor": cursor}
    else:
        raise CheckFailed("page limit reached")
    check(len(tools) > 0, "empty tool list")
    digest = hashlib.sha256(json.dumps(tools, sort_keys=True, separators=(",", ":"),
                                      ensure_ascii=True, allow_nan=False).encode("ascii")).hexdigest()
    return {"scope": "loopback-discovery-only", "result": "PASS",
            "utc": datetime.datetime.now(datetime.timezone.utc).isoformat(timespec="seconds"),
            "probe_sha256": hashlib.sha256(Path(__file__).read_bytes()).hexdigest(),
            "server_name_checked": True, "protocol": protocol, "http": trace,
            "tools_count": len(tools), "pages": page, "names_and_inputs_sha256": digest,
            "resources_advertised": "resources" in caps, "prompts_advertised": "prompts" in caps,
            "tools_call_sent": 0}


def main():
    try:
        check(sys.stdin.isatty(), "interactive terminal required")
        warnings.simplefilter("error", getpass.GetPassWarning)
        print("Local port shown by your test desktop:", file=sys.stderr, flush=True)
        port = int(input())
        report = probe(port, lambda: getpass.getpass("Local token (hidden): "))
        print(json.dumps(report, indent=2))
        return 0
    except CheckFailed as err:
        print("FAIL:", err, file=sys.stderr)
    except (Exception, KeyboardInterrupt) as err:
        print("INCOMPLETE:", type(err).__name__, file=sys.stderr)
    return 1


if __name__ == "__main__":
    sys.exit(main())

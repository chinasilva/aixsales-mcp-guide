"""Independent Python 3.10+ stdio check. No credentials needed for offline runs."""
import argparse
import datetime
import hashlib
import http.client
import json
import os
from pathlib import Path
import subprocess
import sys
import threading

PROTOCOL = "2025-11-25"
INIT = {"protocolVersion": PROTOCOL, "capabilities": {},
        "clientInfo": {"name": "aixsales-bridge-check", "version": "1"}}
META = ("meta_get", "meta_capabilities")
HERE = Path(__file__).resolve().parent


def check(value, reason):
    if not value:
        raise ValueError(reason)


def digest(data):
    return hashlib.sha256(json.dumps(data, sort_keys=True, ensure_ascii=True, allow_nan=False,
                                     separators=(",", ":")).encode("ascii")).hexdigest()


def message(method, sequence, params):
    msg = {"jsonrpc": "2.0", "method": method, "params": params}
    if sequence is not None:
        msg["id"] = sequence
    return json.dumps(msg).encode("ascii")


def result(raw, sequence):
    msg = json.loads(raw)
    check(msg.get("id") == sequence and msg.get("jsonrpc") == "2.0" and
          "error" not in msg and isinstance(msg.get("result"), dict), "invalid RPC result")
    return msg["result"]


def discover(send, expected):
    init = send("initialize", 1, INIT)
    check(init["protocolVersion"] == PROTOCOL and init["serverInfo"]["name"] == expected and
          "tools" in init["capabilities"], "handshake mismatch")
    send("notifications/initialized", None, {})
    listing = send("tools/list", 2, {})
    tools = listing["tools"]
    schemas = {t["name"]: t["inputSchema"] for t in tools}
    check(len(schemas) == len(tools) and "nextCursor" not in listing, "unexpected discovery")
    for tool in tools:
        if expected == "aixsales-mcp-bridge" or tool["name"] in META:
            check(tool["annotations"]["readOnlyHint"] is True and
                  tool["annotations"]["destructiveHint"] is False, "unsafe annotation")
    return init["serverInfo"]["version"], schemas


def call(send, sequence, name, args, fail=False):
    res = send("tools/call", sequence, {"name": name, "arguments": args})
    data = res["structuredContent"]
    check(res["isError"] is fail and json.loads(res["content"][0]["text"]) == data,
          "tool result mismatch for " + name)
    return data


def direct(method, sequence, params):
    # 1.0.139 has a stateless JSON-only HTTP transport.
    conn = http.client.HTTPConnection("127.0.0.1", int(os.environ["AIXSALES_BRIDGE_PORT"]), timeout=12)
    headers = {"Authorization": "Bearer " + os.environ["AIXSALES_BRIDGE_TOKEN"],
               "Content-Type": "application/json", "Accept": "application/json, text/event-stream"}
    if method != "initialize":
        headers["MCP-Protocol-Version"] = PROTOCOL
    try:
        conn.request("POST", "/mcp", message(method, sequence, params), headers)
        resp = conn.getresponse()
        check(resp.status == (202 if sequence is None else 200), "direct HTTP failed")
        if sequence is not None:
            return result(resp.read(8388609), sequence)
    finally:
        conn.close()


def run(args):
    online = bool(args.manifest)
    env = {k: v for k, v in os.environ.items() if k.upper() in
           ("SYSTEMROOT", "PATH", "TEMP", "TMP", "HOME", "USERPROFILE", "DOCKER_HOST")}
    if online:
        for key in ("AIXSALES_BRIDGE_PORT", "AIXSALES_BRIDGE_TOKEN"):
            env[key] = os.environ[key]
    cmd = ["node", str(HERE / "src/index.js")]
    if args.image:
        cmd = ["docker", "run", "--rm", "-i", "--network=none", "--read-only",
               "--cap-drop=ALL", "--security-opt=no-new-privileges", args.image]
    proc = subprocess.Popen(cmd, env=env, stdin=subprocess.PIPE, stdout=subprocess.PIPE)
    timer = threading.Timer(45, proc.kill)
    timer.start()

    def stdio(method, sequence, params):
        proc.stdin.write(message(method, sequence, params) + b"\n")
        proc.stdin.flush()
        if sequence is not None:
            return result(proc.stdout.readline(8388609), sequence)

    try:
        version, schemas = discover(stdio, "aixsales-mcp-bridge")
        check(set(schemas) == {"bridge_status", "bridge_version", *META}, "unexpected tools")
        subset = {k: schemas[k] for k in META}
        receipt = {"utc": datetime.datetime.now(datetime.timezone.utc).isoformat(timespec="seconds"),
                   "transport": "stdio", "protocol": PROTOCOL, "bridge_version": version,
                   "mode": "windows-comparison" if online else "docker-offline" if args.image else "node-offline",
                   "tools": sorted(schemas), "bridge_schemas_sha256": digest(schemas),
                   "forwarded_schemas_sha256": digest(subset)}
        check(call(stdio, 3, "bridge_version", {})["version"] == version, "version mismatch")
        status = call(stdio, 4, "bridge_status", {})
        check(status["connected"] is online, "unexpected status " + str(status.get("code", "")))
        if online:
            client, original = discover(direct, "aixsales-desktop")
            check(client == status["desktopVersion"] and subset == {k: original[k] for k in META},
                  "desktop schema or version mismatch")
            manifest = json.loads(Path(args.manifest).read_text(encoding="utf-8-sig"))
            identity = {key: manifest[key] for key in
                        ("skill_version", "api_version", "contract_digest", "content_sha256")}
            receipt.update(desktop_version=client, desktop_schemas_sha256=digest(original),
                           desktop_tools=len(original), direct_matches_bridge={})
            for i, (name, params) in enumerate(zip(META, [{"loaded_skill": identity}, {"module": "statistics"}])):
                source = call(direct, 3+i, name, params)
                via = call(stdio, 5+i, name, params)
                check(digest(source) == digest(via), "response digest mismatch")
                receipt["direct_matches_bridge"][name] = digest(via)
                if name == "meta_get":
                    check(via["skill_status"] in ("current", "update_available"), "check Skill installation")
                    receipt.update(skill_status=via["skill_status"], licensed=via["licensed"])
                else:
                    receipt.update(statistics_definitions=len(via["items"]))
        else:
            for i, name in enumerate(META):
                check(call(stdio, 5+i, name, {}, True)["code"] == "configuration_required",
                      "expected missing configuration")
            receipt.update(connected=False, offline_metadata_errors=2)
        proc.stdin.close()
        check(proc.wait(timeout=10) == 0 and not proc.stdout.read(), "unclean stdio shutdown")
        return receipt
    finally:
        timer.cancel()
        if proc.poll() is None:
            proc.kill()
            proc.wait()


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--image", help="Local image to run offline with Docker")
    mode.add_argument("--manifest", help="On a verified test PC, supply the installed Skill manifest")
    try:
        print(json.dumps(run(parser.parse_args()), indent=2))
    except Exception as exc:
        print("Check failed:", str(exc) if type(exc) is ValueError else type(exc).__name__, file=sys.stderr)
        sys.exit(1)

# AIXSales local MCP discovery check

AIXSales includes an MCP server in a commercial Windows 10/11 x64 desktop application. The guide repository contains setup materials. This optional probe is a separate client for verification. It cannot start the desktop, execute tools, or grant a license. A reviewer needs a licensed installation on the same PC. A hosted directory cannot reach the reviewer's loopback address.

For the subsequent test that invoked two read-only tools, see [Codex tool-call verification](./CODEX-READONLY.md).

## Observed on release 1.0.139

On 2026-12-18 at 17:33 UTC (2026-12-19 01:33 in China), we ran the original installed Windows application from an isolated copy. We verified the program files against the signed production inventory and started with empty data directories. A separate test connection was prepared and the user activated the desktop interactively. The process listening on loopback matched the verified executable. The existing development instance was excluded.

Two discovery runs enumerated 139 distinct tool names and object input schemas in one page each. The name and input-schema fingerprints matched. The server negotiated MCP 2025-11-25 and advertised tools only. Invalid and missing credentials were rejected. No tool was invoked. This count describes MCP entries in the tested build, independently of native feature counts.

The included script's probe function was called with a local test credential supplied in memory. A separate run checked the server version and listener identity. The wrong-token test is also separate from the public script. The receipt is a first-party observation. No Glama build, hosted check, or business workflow was tested.

## Reproduce on Windows

1. Use a clean test profile with synthetic data only. No TikTok or Facebook login is needed for this check. Record the installed product version and Windows build separately. Use an installer from the [official site](https://aixsales.com/). If available, retain the installer SHA-256 and signing status.
2. In the desktop's connection settings, enable local MCP for the test profile. Verify that the displayed endpoint is exactly `http://127.0.0.1:<port>/mcp`. Check the port belongs to the intended local process before entering its token. A 401 response alone cannot establish identity. Keep the credential on this PC.
3. Review [verify_mcp.py](./verify_mcp.py). Run in an interactive PowerShell console in this folder with Python 3.10+ and no third-party dependencies. Use a fresh filename for each receipt.

```powershell
Get-FileHash -Algorithm SHA256 .\verify_mcp.py
python -I -B .\verify_mcp.py > .\discovery-01.json
if ($LASTEXITCODE -ne 0) { throw 'No passing receipt. Inspect the local error.' }
Get-Content -Raw .\discovery-01.json
```

Enter the numeric port at the first prompt. Enter just the local token at the hidden second prompt. Do not put it on a command line, in a public inspector, or in a file. The script contacts only the entered local port, directly, without environment proxies or redirects. Repeat with a new output filename. Disable the test listener afterwards if it was previously off.

## What the result means

| Step | Expected on this endpoint |
| --- | --- |
| POST initialize without credentials | HTTP 401 before asking for a secret |
| POST initialize with a local Bearer token | HTTP 200, matching JSON-RPC ID, recognized server, supported protocol and tools capability |
| POST notifications/initialized without an ID | HTTP 202 with no body |
| POST tools/list with the negotiated protocol | HTTP 200 on every page, unique names, object input schemas and at least one tool |

The JSON-only probe sends both accepted media types, preserves a returned session ID in memory and follows any cursors up to 50 pages. SSE, unrecognized versions, missing results and excessive responses are outside this probe's scope. They cannot produce a passing receipt. Resource and prompt capability flags are recorded only. No tool calls, resource reads or prompt execution are sent. This is a discovery check, with no claim about business operations, approvals, full protocol conformance, or Glama scoring.

The fingerprint covers the map from tool name to input schema using sorted, compact, ASCII-escaped JSON and SHA-256. It excludes descriptions outside the input schema and all account data. Compare receipts for the same build and configuration. A difference merits investigation. A match alone cannot establish authenticity.

## What to share

Publish only a reviewed receipt with the tested build, Windows version, UTC date, probe checksum, and an explicit environment label. Keep tokens, ports, headers, session IDs, raw responses, configuration, private paths, full schemas, account identifiers and screenshots of settings private. See [the sanitized Windows 1.0.139 receipt](./discovery-1.0.139.json). A developer test or a directory metadata check must be labelled separately.

References include [the desktop setup guide](https://github.com/chinasilva/aixsales-mcp-guide/blob/main/guides/02-mcp.md), [MCP lifecycle](https://modelcontextprotocol.io/specification/2025-11-25/basic/lifecycle), [HTTP transport](https://modelcontextprotocol.io/specification/2025-11-25/basic/transports), and [tool discovery](https://modelcontextprotocol.io/specification/2025-11-25/server/tools).

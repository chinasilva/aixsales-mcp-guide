# Calling read-only AIXSales tools from Codex on Windows

[Sanitized JSON receipt](./codex-readonly-1.0.139.json) · [Earlier discovery check](./VERIFICATION.md)

On 2026-12-19 at 02:01 UTC (10:01 in Shenzhen), we used Codex CLI 0.179.0 to call two metadata tools on an activated, isolated copy of the installed AIXSales 1.0.139 release. Both calls succeeded in each of two sessions. We checked the listening process against the verified Windows executable before and after the calls.

## Results

| Tool | Input | Result in both sessions |
| --- | --- | --- |
| `meta_get` | The installed Skill manifest identity (`loaded_skill`) | Client 1.0.139, licensed, API version 1, Skill 1.20.0, compatibility `current` |
| `meta_capabilities` | `{"module":"statistics"}` | 10 capability definitions for the statistics module |

The registration contained 139 operations classified by the server as 47 read, 83 write and 9 destructive. Only the two read-only tools above were exposed to the test sessions. Names such as `accounts.insights.sync` in the receipt are catalog entries. No sync, account lookup, statistics retrieval or write operation was requested.

## How to repeat the check

1. Use an activated test installation on Windows with no business accounts. Enable local MCP and verify which process owns the loopback port. Keep the token on that PC.
2. In a temporary Codex configuration, use the desktop-generated Streamable HTTP URL and reference the token by environment variable name. Restrict the server to the two tools below. Replace the port placeholder locally.

```toml
[mcp_servers.aixsales_isolated]
url = "http://127.0.0.1:<port>/mcp"
bearer_token_env_var = "AIX_TEST_MCP_ONLY"
enabled_tools = ["meta_get", "meta_capabilities"]
```

3. Start `codex app-server --stdio`. Use an app-server client to send `initialize` with experimental API support, followed by `initialized`. Start an ephemeral, read-only thread with `thread/start`. Check `mcpServerStatus/list` for that thread and server. Confirm both tools are marked read-only and neither is destructive.
4. Use `mcpServer/tool/call` with the returned thread ID and server name. Call `meta_get` first. Set `arguments.loaded_skill` to the four fields `skill_version`, `api_version`, `contract_digest` and `content_sha256` from the installed AIXSales Skill manifest. Check the returned client version, license flag and Skill compatibility. This test observed `current`.
5. Call `meta_capabilities` with `arguments` set to `{"module":"statistics"}`. For each response confirm `isError` is false and that `structuredContent` equals the JSON parsed from the first text content block. Repeat in a fresh session.

The test harness sent explicit app-server requests over stdio. Codex connected directly to the local MCP server over Streamable HTTP. No model turn selected the tools. The [Python discovery probe](./verify_mcp.py) remains discovery-only and cannot reproduce these tool calls by itself.

## Reading the evidence

The [receipt](./codex-readonly-1.0.139.json) contains the second run and a summary of the first. After both calls succeeded and Codex exited with code 0, a Windows temporary-directory lock prevented the first run from saving a standalone receipt. We compared the two response digests printed by that run with those from the second run. Both matched. Elapsed times are rounded to milliseconds.

Each digest is SHA-256 of the structured response serialized with sorted keys, compact separators and ASCII escaping. The receipt omits raw responses, credentials, account data, local paths and session identifiers. The hashes permit comparison of results, without establishing third-party verification.

This first-party test covers two metadata calls on an existing installation. It does not test a fresh install, business workflows, a Glama build or hosted introspection.

# AIXSales MCP Bridge

A local stdio server for MCP clients that launch a command. It starts on Linux or Windows with no account, license, network service or secrets. Two diagnostics work independently. The other two tools read metadata from the commercial Windows application on the same machine. The [MIT license](LICENSE) covers this Bridge. The [scope notice](https://github.com/chinasilva/aixsales-mcp-guide/blob/main/NOTICE) explains the separate commercial license for the desktop application.

| Tool | Input | What happens |
| --- | --- | --- |
| `bridge_version` | `{}` | Returns the package version and supported stdio and desktop protocols. |
| `bridge_status` | `{}` | Checks configuration. When configured, authenticates, initializes and compares both metadata schemas and read-only hints. Calls no desktop tool. |
| `meta_get` | `{}` or `{"loaded_skill":{…}}` | Reads the real version, license flag, Skill information and operation catalog. Include the installed manifest identity for a compatibility check. |
| `meta_capabilities` | `{}` or `{"module":"statistics"}` | Reads capability definitions. Filters include `accounts`, `proxies`, `tasks` and `statistics`. |

Catalog entries describe desktop functionality. The Bridge can never dispatch those entries as tools. It exposes no account queries, publishing, generic RPC or write endpoint.

## Install and run

Use Node.js 24 LTS and npm. From the repository root, run the following commands.

```sh
cd bridge
npm ci --ignore-scripts
npm test
node src/index.js
```

The last command waits for JSON-RPC on stdin. An idle terminal is expected. For a complete offline handshake from another terminal, run `python bridge/verify.py` from the repository root with Python 3.10+. The check starts its own process.

Point a stdio client at the installed file. Replace the example path with its absolute location. Use a trusted local checkout.

```json
{
  "mcpServers": {
    "aixsales-bridge": {
      "command": "node",
      "args": ["C:/tools/aixsales-mcp-guide/bridge/src/index.js"]
    }
  }
}
```

For Codex, a local configuration can pass environment variables by name.

```toml
[mcp_servers.aixsales_bridge]
command = "node"
args = ["C:/tools/aixsales-mcp-guide/bridge/src/index.js"]
env_vars = ["AIXSALES_BRIDGE_PORT", "AIXSALES_BRIDGE_TOKEN"]
```

## Connect to Windows

1. Check the local AIXSales instance and port in Settings → AI Assistant. Verify the process owning the loopback port before supplying credentials. Stop if it belongs to another program.
2. Pass the decimal port (1024–65535) as `AIXSALES_BRIDGE_PORT` and the token alone as `AIXSALES_BRIDGE_TOKEN` through the local client's secure environment. Keep both out of tool arguments. Never put a token in a repository, prompt, image, Glama or remote inspector. The Bridge intentionally ignores general desktop connection variables.
3. Restart the stdio client. Call `bridge_status`, then `meta_get`. For a Skill check, pass `loaded_skill` with `skill_version`, `api_version`, `contract_digest` and `content_sha256` from the loaded manifest. Follow the desktop Skill's compatibility guidance before continuing. Request `meta_capabilities` with `{"module":"statistics"}` for definitions only.

A successful status confirms an authenticated compatible interface. Only `meta_get` reports the license flag. Each request checks the desktop again. Calls go to a fixed `http://127.0.0.1:<port>/mcp` endpoint with JSON responses, no redirects, no proxy and a ten-second deadline. The desktop must implement the single-page discovery contract tested on 1.0.139. Future incompatible schemas fail closed.

A status check returns `connected: false` and a code when the desktop is unavailable. Metadata calls signal `isError: true` on failure. Check both environment variables for `configuration_required`, the decimal port for `invalid_port` and the bare token for `invalid_token`. For `authorization_failed` verify the correct instance and refresh its credential locally. For `unreachable` or `timeout` check that the desktop is running. For `incompatible_desktop` check the version and schemas. Other response errors omit upstream bodies. Successful metadata is returned to your MCP client, so choose a trusted client.

## Docker and reproducible checks

Build from the repository root. The image runs as a non-root user and speaks stdio. Use the default command without a TTY.

```sh
docker build -t aixsales-bridge:0.1.0 .
docker run --rm -i --network=none --read-only --cap-drop=ALL aixsales-bridge:0.1.0
```

For an automated run, replace the second command with `python3 bridge/verify.py --image aixsales-bridge:0.1.0`. The script starts a fresh isolated container, negotiates MCP, checks the exact tool set, exercises both diagnostics and verifies two explicit metadata errors. No Windows token is needed. Container loopback belongs to the container. Run Node natively on Windows for live desktop access.

For an independent live comparison, use an isolated activated Windows test installation without business accounts. Verify the process and configure the two environment variables in the test shell first. Run from the root in PowerShell.

```powershell
python bridge/verify.py --manifest "$HOME/.agents/skills/aixsales-desktop/skill-manifest.json"
```

The script performs one direct and one bridged call per metadata tool. It compares input schemas and structured results, checking that text and structured outputs agree. Hashes use sorted compact ASCII-escaped JSON as in the [Windows baseline](../verification/1.0.139/CODEX-READONLY.md). The four Bridge tools, the two forwarded schemas and the full desktop catalog have separate fingerprints. [First-party receipts](evidence/) include local test conditions. Glama builds and scores require independent verification.

## 中文速查

在仓库根目录进入 `bridge`，使用 Node.js 24 执行 `npm ci --ignore-scripts` 和 `npm test`。在客户端按上方示例配置 `node` 和入口文件绝对路径。无配置时可用 `bridge_version` 和 `bridge_status`，两个元数据工具会明确返回错误。

真机接入请在 Windows 本机核对监听进程，再通过客户端安全环境传入 `AIXSALES_BRIDGE_PORT` 和 `AIXSALES_BRIDGE_TOKEN`。只填端口数字和原始令牌，不要写入配置文件或上传。按顺序检查连接、版本与 Skill 兼容性、能力定义。Docker 用于隔离验证，无法通过容器自身回环地址连接宿主机。Bridge 不提供业务操作，桌面端商业授权范围保持不变。

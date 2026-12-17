# Connect a compatible MCP client

A Skill describes how to perform a workflow. MCP connects the assistant to local tools. In Connection & Advanced Settings, choose the format for Claude Code, Codex, WorkBuddy, Qwen Code or Qwen Office. Use the client-generated address and the credential storage recommended by your assistant. Keep the local service on the same PC.

### Try this prompt

> Which actions can this client run directly, which require a preview and which open a desktop form? Check availability only.

### Check the result

A list of available tools confirms discovery. If tools are missing, check the service switch, app version, account permissions and whether your current chat started after installation.

[Desktop walkthrough](https://aixsales.com/en/help/article/t60) · [All guides](../README.md)

---

## 连接支持 MCP 的助手

Skill 提供操作说明，MCP 连接本机工具。在「连接与高级设置」选择 Claude Code、Codex、WorkBuddy、Qwen Code 或千问办公对应的格式。使用界面显示的地址，在本机按助手要求配置授权信息。不要把凭据放进对话或仓库。

### 可以这样问

> 按当前客户端实际返回的能力，列出直接查询、需要先预览、需要打开桌面窗口的例子。只做检查。

### 如何核对

看到工具列表后再核对具体操作。缺少工具时检查服务开关、客户端版本、授权范围及会话是否在更新后新建。

[对应操作指南](https://aixsales.com/help/article/t60) · [返回中文目录](../README.zh-CN.md)

---

## Local MCP Client Configuration (Sanitized Example)

Replace the placeholders below with the local port and token generated inside the **AI Acquisition** panel of your licensed **AIXSales for Windows** desktop app (`$99.90/month`).

### Option A: Streamable HTTP / Remote-style Local Endpoint
*(Use for MCP clients that support `url` + `headers` directly.)*

```json
{
  "mcpServers": {
    "aixsales": {
      "url": "http://127.0.0.1:<LOCAL_PORT>/mcp",
      "headers": {
        "Authorization": "Bearer <YOUR_LOCAL_AIXSALES_MCP_TOKEN>"
      }
    }
  }
}
```

### Option B: Stdio Bridge Example
*(Use if your MCP client expects a local command launcher — e.g., Claude Desktop `claude_desktop_config.json`.)*

```json
{
  "mcpServers": {
    "aixsales": {
      "command": "<PATH_TO_AIXSALES_MCP_BRIDGE_EXE>",
      "args": [
        "--endpoint",
        "http://127.0.0.1:<LOCAL_PORT>/mcp"
      ],
      "env": {
        "AIXSALES_MCP_TOKEN": "<YOUR_LOCAL_AIXSALES_MCP_TOKEN>"
      }
    }
  }
}
```

> **Security & Compatibility Note:** Never commit your real `AIXSALES_MCP_TOKEN` or local account data to Git. Config schema keys (`mcpServers`, `url`, `headers`, `command`, `env`) may vary slightly by client (Claude Desktop, Cursor, Windsurf, Gemini CLI) — verify against your client's current MCP documentation.

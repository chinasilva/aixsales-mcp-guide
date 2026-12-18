# Connect a compatible MCP client

A Skill describes how to perform a workflow. MCP connects the assistant to local tools. In Connection & Advanced Settings, AIXSales provides **5 built-in MCP configuration formats** for Claude Code, Codex, WorkBuddy, Qwen Code, and Qwen Office (distinct from the **11 AI assistants** with Skill installation profiles in [`FAQ.md`](../FAQ.md)). Other MCP-compatible clients can be configured manually according to their own documentation and verified with a read-only check; feature parity across clients is not guaranteed. Use the client-generated address and the credential storage recommended by your assistant, and keep the local service on the same PC.

### Try this prompt

> Which actions can this client run directly, which require a preview and which open a desktop form? Check availability only.

### Check the result

A list of available tools confirms discovery. If tools are missing, check the service switch, app version, account permissions and whether your current chat started after installation.

[Desktop walkthrough](https://aixsales.com/en/help/article/t60) · [All guides](../README.md)

---

## 连接支持 MCP 的助手

Skill 提供操作说明，MCP 连接本机工具。在「连接与高级设置」中，AIXSales 提供 **5 个内置 MCP 配置格式**：Claude Code、Codex、WorkBuddy、Qwen Code、千问办公（区别于 [`FAQ.md`](../FAQ.md) 中提供 Skill 安装适配的 **11 款助手**）。其他支持 MCP 的客户端请按各自文档手动配置，并用只读操作验证连接，不承诺各客户端功能等价。使用界面显示的地址，在本机按助手要求配置授权信息，不要把凭据放进对话或仓库。

### 可以这样问

> 按当前客户端实际返回的能力，列出直接查询、需要先预览、需要打开桌面窗口的例子。只做检查。

### 如何核对

看到工具列表后再核对具体操作。缺少工具时检查服务开关、客户端版本、授权范围及会话是否在更新后新建。

[对应操作指南](https://aixsales.com/help/article/t60) · [返回中文目录](../README.zh-CN.md)

---

## Local MCP Client Configuration (Sanitized Example)

For the **5 built-in MCP configuration formats**, copy the generated format directly from Connection & Advanced Settings. The sanitized examples below are for manual configuration reference: replace the placeholders with the local port and token from the **AI Acquisition** panel of your licensed **AIXSales for Windows** desktop app (`$99.90/month`).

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
*(Structure example only for MCP clients that expect a local command launcher, such as Claude Desktop `claude_desktop_config.json`; not one of the 5 built-in MCP configuration formats.)*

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

> **Security & Compatibility Note:** Never commit your real `AIXSALES_MCP_TOKEN` or local account data to Git. Config schema keys (`mcpServers`, `url`, `headers`, `command`, `env`) vary by client — configure other MCP-compatible clients according to their own documentation, verify the connection with a read-only check first, and note that feature parity across clients is not guaranteed.

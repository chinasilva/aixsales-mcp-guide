# AIXSales MCP 与 Skill 集成指南

[![chinasilva/aixsales-mcp-guide MCP server](https://glama.ai/mcp/servers/chinasilva/aixsales-mcp-guide/badges/score.svg)](https://glama.ai/mcp/servers/chinasilva/aixsales-mcp-guide)
[![Indexed on TensorBlock MCP Index](https://mcp-index.tensorblock.co/v1/servers/github-chinasilva-aixsales-mcp-guide-07489ad7/badge.svg)](https://www.tensorblock.co/mcp/servers/github-chinasilva-aixsales-mcp-guide-07489ad7)

[**AIXSales MCP Bridge**](./bridge/) 是采用 MIT 许可的 stdio 服务，提供 4 个只读工具。离线可查 Bridge 版本和连接配置，接入本机 Windows 桌面端后可查客户端版本、Skill 兼容状态及能力目录。[安装与验收](./bridge/README.md) · [Dockerfile](./Dockerfile) · [测试回执](./bridge/evidence/)

本仓库是 **AIXSales** 的官方配置文档、MCP 接入示例与 Skill 使用指南。**AIXSales** 是一款面向 **Windows (64-bit)** 的**商业付费、闭源本地优先桌面工作台（$99.90/月）**，可将你的本地 AI Agent 转化为 **TikTok 与 Facebook 获客引擎**。

- 🌐 官方网站：[https://aixsales.com/](https://aixsales.com/)
- 🔌 AI Agent 集成说明：[https://aixsales.com/ai-agent-integration/](https://aixsales.com/ai-agent-integration/)
- 📖 帮助中心：[https://aixsales.com/en/help/](https://aixsales.com/en/help/)
- 💳 定价：**$99.90 / 月**（商业授权 · 非开源）
- 💻 运行平台：Windows 10 / 11 (64-bit) 桌面端

> [MIT 许可](./LICENSE)适用于 Bridge 和 [NOTICE](./NOTICE) 列明的材料。AIXSales 桌面应用继续采用商业闭源授权。

---

## 核心能力

- **81 个原生平台工具**：内置 **29 个 TikTok 工具** 与 **52 个 Facebook 工具**，统一集成在 Windows 桌面工作台中。
- **为 11 款助手提供 Skill 安装适配**：支持为 11 款外部 AI 助手安装和更新 Skill（完整名单见 [`FAQ.md`](./FAQ.md)）。当前 AI 获客工作流与演示视频主要聚焦于 **TikTok**。
- **本地 MCP 连接与 5 个内置配置格式**：在客户端内提供 **Claude Code、Codex、WorkBuddy、Qwen Code、千问办公** 5 个内置 MCP 配置格式（详见 [`guides/02-mcp.md`](./guides/02-mcp.md)）。其他支持 MCP 的客户端请按各自文档手动配置，并用只读操作验证连接，不承诺各客户端功能等价。
- **本地优先隐私架构**：TikTok 与 Facebook 的账号凭证、会话和采集到的线索均保留在本地 PC；授权验证与可选联网功能仅传输必要数据。
- **人工审批门禁**：AI Agent 生成的执行计划（例如 *12 videos · 4 accounts · Pending approval*）会先进入待审批状态，由人工确认后再执行。

## 产品与方案入口

### 核心功能
- [TikTok 获客 (TikTok Lead Generation)](https://aixsales.com/tiktok-lead-generation/) — 29 个 TikTok 原生工具
- [Facebook 获客 (Facebook Lead Generation)](https://aixsales.com/facebook-lead-generation/) — 52 个 Facebook 原生工具
- [多账号管理 (Multi-Account Management)](https://aixsales.com/multi-account-management/) — Windows 本地多账号管理
- [批量视频发布 (Bulk Video Publishing)](https://aixsales.com/bulk-video-publishing/) — 支持人工审批的多账号发布计划
- [评论区线索采集 (Comment Lead Collection)](https://aixsales.com/comment-lead-collection/) — 从评论区提取高意向潜在客户

### 行业解决方案
- [外贸出口 (Export Business)](https://aixsales.com/solutions/export-business/)
- [跨境电商 (Cross-Border E-Commerce)](https://aixsales.com/solutions/cross-border-ecommerce/)
- [社媒代运营机构 (Social Media Agency)](https://aixsales.com/solutions/social-media-agency/)

### 方案对比
- [AIXSales vs. Phantombuster](https://aixsales.com/vs/phantombuster/) — 本地 Windows 桌面（$99.90/月）对比云端浏览器自动化
- [AIXSales vs. Apify](https://aixsales.com/vs/apify/) — 垂直 TikTok/Facebook 获客工作台对比按算力计费的通用云爬虫

---

## MCP 脱敏配置示例

安装并激活 **AIXSales Windows 客户端**后，可在「连接与高级设置」中直接选用 **5 个内置 MCP 配置格式**，或参考下方脱敏示例，将 **AI Acquisition** 面板中的本地地址和令牌填入你的 AI 客户端配置（完整说明见 [`guides/02-mcp.md`](./guides/02-mcp.md)）：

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

*提示：请将 `<LOCAL_PORT>` 与 `<YOUR_LOCAL_AIXSALES_MCP_TOKEN>` 替换为本地客户端实际生成的值，切勿将真实令牌提交到公开仓库。*

---

## 在 Glama 上试用 AIXSales MCP Bridge

[查看四个工具和质量评分](https://glama.ai/mcp/servers/chinasilva/aixsales-mcp-guide) · [查看工具参数](https://glama.ai/mcp/servers/chinasilva/aixsales-mcp-guide/schema)

Glama 已构建 Bridge 0.1.0，并通过 stdio 使用 MCP `2025-11-25` 发现全部四个工具。2026 年 12 月 19 日，Glama 给出的工具定义质量评级为 **A（3.7/5）**。

无需安装 AIXSales 即可在项目页选择 **Try in Browser**，或使用 [MCP Inspector](https://glama.ai/mcp/inspector)，以 `{}` 调用 `bridge_version` 或 `bridge_status`。未连接桌面端时，状态会显示 `connected: false`。如需调用 `meta_get` 和 `meta_capabilities`，请在 Windows 电脑上按[本机接入说明](./bridge/README.md#connect-to-windows)配置，令牌只保留在本机。

Glama 的评估范围仅限 Bridge 的四个工具。桌面端转发结果见[本地 Docker 和 Windows 对照记录](./bridge/evidence/)。

## Windows 正式版 MCP 只读验证

我们在已激活的 Windows **1.0.139** 正式版隔离副本上完成了两次本机工具发现检查。每次均发现 **139 个 MCP 工具**，工具名称与输入结构的摘要一致，业务工具调用次数为零。这个数字只适用于本次测试的版本，与 81 项平台原生功能的统计口径不同。本次检查不包含 Glama 构建或评分。

[复测步骤](./verification/1.0.139/VERIFICATION.md) · [脱敏回执](./verification/1.0.139/discovery-1.0.139.json) · [独立 Python 探针](./verification/1.0.139/verify_mcp.py)

### Codex 只读调用

我们在两个独立的 **Codex CLI 0.179.0** 会话中分别调用了 `meta_get` 和 `meta_capabilities`。两轮均确认客户端已授权、Skill 版本匹配，并返回 10 项统计能力定义。测试未查询业务账号或实际统计数据。

[Codex 实测与复测步骤](./verification/1.0.139/CODEX-READONLY.md) · [脱敏调用回执](./verification/1.0.139/codex-readonly-1.0.139.json)

---

## MIT 许可适用范围

[MIT 许可](./LICENSE)仅适用于 `chinasilva/aixsales-mcp-guide` 仓库中的文档、Markdown 指南、JSON 配置模板、CSV 示例、`bridge/` 下的 AIXSales MCP Bridge 源码、包清单、测试和验证材料，以及根目录的 `Dockerfile`、`.dockerignore`、`.gitignore` 和以下三个验证文件。第三方依赖各自保留原有许可证。

- [`verification/1.0.139/verify_mcp.py`](./verification/1.0.139/verify_mcp.py)
- [`verification/1.0.139/discovery-1.0.139.json`](./verification/1.0.139/discovery-1.0.139.json)
- [`verification/1.0.139/codex-readonly-1.0.139.json`](./verification/1.0.139/codex-readonly-1.0.139.json)

### 商业软件排除声明

AIXSales Windows 桌面应用、二进制文件、后端服务、平台原生工具（29 个 TikTok 工具和 52 个 Facebook 工具）以及商业版 Skill/MCP 运行时均为专有闭源软件，不在本 MIT 许可范围内。这些软件仅通过 [AIXSales 官网](https://aixsales.com/) 提供付费商业授权，价格为每月 99.90 美元。

## 仓库目录

| 路径 | 说明 |
| --- | --- |
| [guides/01-setup.md](./guides/01-setup.md) – [guides/10-receipts.md](./guides/10-receipts.md) | 安装配置、MCP 连接、Skill 使用与执行回执指南 |
| [examples/four-markets.csv](./examples/four-markets.csv) | 四大市场规划示例 CSV |
| [FAQ.md](./FAQ.md) | 授权、隐私与 MCP 常见问题 |
| [CHANGELOG.md](./CHANGELOG.md) | 文档更新记录 |
| [README.md](./README.md) | 英文说明 |
| [LICENSE](./LICENSE) | MIT 许可正文 |
| [NOTICE](./NOTICE) | 许可适用范围和商业软件排除声明 |

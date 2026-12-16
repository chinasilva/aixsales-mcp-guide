# AIXSales · 本机 AI 助手接入与实操

[English](README.md) · [Windows 客户端](https://aixsales.com/zh-cn/ai-agent-integration/?utm_source=github&utm_medium=referral&utm_campaign=axs_g30_202612&utm_content=gh_guide_zh) · [帮助中心](https://aixsales.com/help/)

用同一台 64 位 Windows 电脑上的助手查询账号、复盘已保存的评论、检查短视频排期。这里提供文档、示例提示词和练习表。客户端需另行从官网下载并激活。

## 第一次连接

1. 打开「设置 → AI 助手」，在管理本机助手中安装对应 Skill。
2. 打开本机连接服务，在助手中新建对话。
3. 先问「列出本机客户端当前可用的操作，只读，不提交任务」。将回复与客户端核对。

Skill 安装适配 11 款助手。Claude Code、Codex、WorkBuddy、Qwen Code、千问办公另有内置 MCP 配置格式。实际操作以当前版本、平台和授权为准。

## 双语指南

- [在 Windows 安装技能](guides/01-setup.md)
- [连接支持 MCP 的助手](guides/02-mcp.md)
- [用 Codex 查询本机记录](guides/03-codex.md)
- [在豆包工作读取作品快照](guides/04-doubao.md)
- [按分组检查账号状态](guides/05-account-check.md)
- [核对四账号发布计划](guides/06-batch-preview.md)
- [按视频复盘评论](guides/07-comments.md)
- [区分累计与新增播放](guides/08-performance.md)
- [调研 Facebook 公共主页和帖子](guides/09-facebook.md)
- [先读任务回执再决定是否重试](guides/10-receipts.md)

## 先练习一次

用[四市场核对表](examples/four-markets.csv)找出缺少文件的位置，再对照第六篇。示例表使用虚构账号和文件名。提问或反馈时请隐藏本机凭据、真实账号及客户资料。

[常见问题](FAQ.md) · [版本记录](CHANGELOG.md)

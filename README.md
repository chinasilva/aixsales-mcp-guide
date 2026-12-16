# AIXSales · AI assistant setup and workflow guides

[简体中文](README.zh-CN.md) · [Windows desktop app](https://aixsales.com/ai-agent-integration/?utm_source=github&utm_medium=referral&utm_campaign=axs_g30_202612&utm_content=gh_guide_en) · [Help Center](https://aixsales.com/en/help/)

Connect your own AI assistant to AIXSales on a 64-bit Windows PC. Start with a read-only check, verify a saved task and preview a video plan before approving any action.

AIXSales is a licensed desktop product. This repository contains documentation, example prompts and a synthetic planning sheet. Install the app from its official site. Use the same computer for the assistant and the running app. Keep access tokens, account records and private media out of issues and screenshots.

## Start here

1. Open Settings → AI Agents and install the matching Skill.
2. Enable the local service. Start a new chat in your assistant.
3. Ask which actions are available in the running client, without submitting any task.

The app offers 11 Skill installation profiles and built-in MCP configuration formats for Claude Code, Codex, WorkBuddy, Qwen Code and Qwen Office. Available actions vary by client version, platform and authorization.

## Workflows

- [Install the Skill on Windows](guides/01-setup.md)
- [Connect a compatible MCP client](guides/02-mcp.md)
- [Start a read-only Codex session](guides/03-codex.md)
- [Read a saved snapshot in Doubao Work](guides/04-doubao.md)
- [Check which accounts need attention](guides/05-account-check.md)
- [Check a four-account video plan](guides/06-batch-preview.md)
- [Review saved comments by video](guides/07-comments.md)
- [Compare cumulative and incremental views](guides/08-performance.md)
- [Research Facebook Pages and posts](guides/09-facebook.md)
- [Read a task receipt before retrying](guides/10-receipts.md)

## A small test you can run without posting

Open the [four-market planning sheet](examples/four-markets.csv). Find the missing file in a 12-slot plan, then check the answer in the batch preview guide. All accounts and filenames in the sheet are fictional.

[FAQ](FAQ.md) · [Release notes](CHANGELOG.md)

# AIXSales MCP & Skill Integration Guide

[![Indexed on TensorBlock MCP Index](https://mcp-index.tensorblock.co/v1/servers/github-chinasilva-aixsales-mcp-guide-07489ad7/badge.svg)](https://www.tensorblock.co/mcp/servers/github-chinasilva-aixsales-mcp-guide-07489ad7) [![chinasilva/aixsales-mcp-guide MCP server](https://glama.ai/mcp/servers/chinasilva/aixsales-mcp-guide/badges/score.svg)](https://glama.ai/mcp/servers/chinasilva/aixsales-mcp-guide)

[**AIXSales MCP Bridge**](./bridge/) is an MIT-licensed stdio server with four read-only tools. Check the Bridge version and connection offline, or connect it to the local Windows app to read its version, Skill compatibility and capability catalog. [Install and verify](./bridge/README.md) · [Dockerfile](./Dockerfile) · [Test receipts](./bridge/evidence/)

Official documentation, MCP configuration examples, and Skill guides for **AIXSales** — a **commercial, closed-source, local-first Windows (64-bit) desktop workspace ($99/month)** that turns your local AI agent into a **TikTok & Facebook lead generation engine**.

- 🌐 Official Website: [https://aixsales.com/](https://aixsales.com/)
- 🔌 AI Agent Integration: [https://aixsales.com/ai-agent-integration/](https://aixsales.com/ai-agent-integration/)
- 📖 Help Center: [https://aixsales.com/en/help/](https://aixsales.com/en/help/)
- 💳 Pricing: **$99 / month** (Commercial License · Proprietary Software)
- 💻 Platform: Windows 10 / 11 (64-bit) Desktop

> The [MIT license](./LICENSE) covers the Bridge and the materials listed in [NOTICE](./NOTICE). The AIXSales desktop application remains commercial and closed source.

---

## What AIXSales Includes

- **81 native platform tools:** **29 TikTok tools** and **52 Facebook tools** maintained inside one Windows desktop workspace.
- **Skill installation profiles for 11 AI assistants:** Provides Skill installation support for 11 external AI assistants (see [`FAQ.md`](./FAQ.md) for the full list). Current AI acquisition workflows and product demos focus primarily on **TikTok**.
- **Local MCP connection & 5 built-in configuration formats:** Provides built-in MCP configuration formats for **Claude Code, Codex, WorkBuddy, Qwen Code, and Qwen Office** (see [`guides/02-mcp.md`](./guides/02-mcp.md)). Other MCP-compatible clients can be configured manually according to their own documentation and verified with a read-only check; feature parity across clients is not guaranteed.
- **Local-first privacy architecture:** Your TikTok/Facebook credentials, account sessions, and collected leads stay on your PC. Licensing and optional online features transmit only what is needed.
- **Approval-gated execution:** Instead of letting an AI agent run blindly on live accounts, AIXSales stages structured plans (e.g., *12 videos · 4 accounts · Pending approval*) for human review before execution.

## Core Tool & Solution Pages

### Platform Capabilities
- [TikTok Lead Generation](https://aixsales.com/tiktok-lead-generation/) — 29 native TikTok tools for discovery, outreach prep, and AI workflows
- [Facebook Lead Generation](https://aixsales.com/facebook-lead-generation/) — 52 native Facebook tools for group/page prospecting and lead workflows
- [Multi-Account Management](https://aixsales.com/multi-account-management/) — Manage multiple social accounts locally on Windows
- [Bulk Video Publishing](https://aixsales.com/bulk-video-publishing/) — Stage approval-gated multi-account publishing plans
- [Comment Lead Collection](https://aixsales.com/comment-lead-collection/) — Capture intent signals directly from video and post comments

### Industry Solutions
- [Export Business](https://aixsales.com/solutions/export-business/) — B2B buyer discovery across TikTok and Facebook
- [Cross-Border E-Commerce](https://aixsales.com/solutions/cross-border-ecommerce/) — Creator research and regional publishing workflows
- [Social Media Agency](https://aixsales.com/solutions/social-media-agency/) — Local-first client account isolation with human approval gates

### Comparisons
- [AIXSales vs. Phantombuster](https://aixsales.com/vs/phantombuster/) — Local Windows desktop ($99/mo) vs. cloud browser Phantoms and session cookie uploads
- [AIXSales vs. Apify](https://aixsales.com/vs/apify/) — Purpose-built TikTok & Facebook workspace vs. variable compute-unit scraping Actors

---

## Quick MCP Configuration Example (Sanitized)

After installing and activating **AIXSales for Windows**, choose one of the **5 built-in MCP configuration formats** in Connection & Advanced Settings, or adapt the sanitized example below with your local endpoint and token from the **AI Acquisition** panel (see [`guides/02-mcp.md`](./guides/02-mcp.md) for details):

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

*Note: Replace `<LOCAL_PORT>` and `<YOUR_LOCAL_AIXSALES_MCP_TOKEN>` with the values shown in your local AIXSales desktop app. Do not commit live tokens to version control.*

---

## Windows MCP verification

Two local discovery checks of the activated Windows **1.0.139** release each returned **139 MCP tools** with matching names and input schemas. Both checks used an isolated copy of the installed application. Neither invoked any tools. This version-specific discovery count is separate from the 81 native platform features.

[Reproduce the check](./verification/1.0.139/VERIFICATION.md) · [Read the sanitized receipt](./verification/1.0.139/discovery-1.0.139.json) · [Inspect the Python probe](./verification/1.0.139/verify_mcp.py)

### Read-only calls from Codex

In a separate test, **Codex CLI 0.179.0** called `meta_get` and `meta_capabilities` twice each. Both sessions confirmed the license and Skill compatibility and returned 10 statistics capability definitions. No business accounts were queried.

[Codex test and reproduction steps](./verification/1.0.139/CODEX-READONLY.md) · [Sanitized tool-call receipt](./verification/1.0.139/codex-readonly-1.0.139.json)

## AIXSales MCP Bridge on Glama

[Browse the four tools and their quality scores](https://glama.ai/mcp/servers/chinasilva/aixsales-mcp-guide) or [inspect their schemas](https://glama.ai/mcp/servers/chinasilva/aixsales-mcp-guide/schema). Glama built Bridge 0.1.0 and discovered all four tools over stdio using MCP `2025-11-25`. On December 19, 2026, Glama rated the tool definitions **A (3.7/5)**.

To try the Bridge without installing AIXSales, select **Try in Browser** on the listing or use [MCP Inspector](https://glama.ai/mcp/inspector). Call `bridge_version` or `bridge_status` with `{}`. Without a local desktop connection, status reports `connected: false`. Use `meta_get` and `meta_capabilities` on your Windows PC with the [local setup](./bridge/README.md#connect-to-windows). Keep the desktop token on that PC.

[Local Docker and Windows checks](./bridge/evidence/) compare the Bridge with the desktop interface. Glama's evaluation covers the four Bridge tools only.

---

## MIT license scope

The [MIT license](./LICENSE) applies ONLY to the documentation, Markdown guides, JSON configuration
templates, CSV examples, the AIXSales MCP Bridge source, package manifests, tests,
and verification materials under `bridge/`, the root `Dockerfile`, `.dockerignore` and
`.gitignore`, and the following three verification files in this repository
(`chinasilva/aixsales-mcp-guide`). Third-party dependencies retain their own licenses.

- [`verification/1.0.139/verify_mcp.py`](./verification/1.0.139/verify_mcp.py)
- [`verification/1.0.139/discovery-1.0.139.json`](./verification/1.0.139/discovery-1.0.139.json)
- [`verification/1.0.139/codex-readonly-1.0.139.json`](./verification/1.0.139/codex-readonly-1.0.139.json)

### Proprietary software

The AIXSales Windows desktop application, binaries, backend services, native platform
tools (29 TikTok tools and 52 Facebook tools), and commercial Skill/MCP runtimes are
NOT open-source and are NOT covered by this license. They are proprietary commercial
software available exclusively under a paid license ($99/month) at [AIXSales](https://aixsales.com/).

## Repository Structure

| Path | Description |
| --- | --- |
| [guides/01-setup.md](./guides/01-setup.md) – [guides/10-receipts.md](./guides/10-receipts.md) | Step-by-step setup, MCP connection, Skills, and execution receipt guides |
| [examples/four-markets.csv](./examples/four-markets.csv) | Sample multi-market planning CSV |
| [FAQ.md](./FAQ.md) | Frequently asked questions on licensing, privacy, and MCP setup |
| [CHANGELOG.md](./CHANGELOG.md) | Documentation updates |
| [README.zh-CN.md](./README.zh-CN.md) | 简体中文说明 |
| [LICENSE](./LICENSE) | MIT license text |
| [NOTICE](./NOTICE) | License scope and proprietary software exclusions |


<!-- [![M8ven Score](https://m8ven.ai/badge/mcp/chinasilva-aixsales-mcp-guide-jx2j96?v=8ef848f71655e756bde0c7977500b6eb)](https://m8ven.ai/mcp/chinasilva-aixsales-mcp-guide-jx2j96?s=readme) --> [![M8ven Verified](https://m8ven.ai/badge/mcp/chinasilva/aixsales-mcp-guide?variant=verified)](https://m8ven.ai/mcp/chinasilva/aixsales-mcp-guide?s=readme)

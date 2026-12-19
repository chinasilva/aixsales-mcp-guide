# Bridge 0.1.0 verification, 2026-12-19

These are first-party tests. No Glama result is included.

| Environment | Observation |
| --- | --- |
| [Windows 1.0.139](windows-1.0.139.json) | Two fresh Node.js 24.22.3 stdio processes. Each returned four tools. The two forwarded schemas matched the corresponding desktop schemas exactly. |
| [Linux amd64 Docker](docker-linux.json) | Node.js 24.24.0 on Docker Engine 26.1.5 in Debian WSL2. Cold start under user `node`, network disabled, read-only filesystem, all capabilities dropped and no desktop configuration. The same four schemas were discovered. Both metadata calls returned explicit configuration errors. |
| Packaged CLI | Installed the local npm tarball in a separate directory and negotiated MCP 2025-11-25 through its command shim. |

On Windows we checked the listener PID, executable path, [release executable hash](../../verification/1.0.139/discovery-1.0.139.json) and isolated data locations outside the portable [verification script](../verify.py) before and after each run. The isolated desktop was activated and had zero accounts. The script compared each direct HTTP result with its stdio counterpart. The two hashes in each run also matched the [previous Codex results](../../verification/1.0.139/codex-readonly-1.0.139.json). Each path made four tool calls across the two runs. All eight calls were metadata reads. No business accounts, activity statistics or write operations were requested.

The full desktop fingerprint covers 139 tools. Only two desktop schemas are included in the forwarded fingerprint. The Bridge fingerprint also includes its two diagnostic tools. No forwarding of the other 137 desktop tools was tested or implemented.

We used the repository Dockerfile, a fresh dependency install from the lockfile, and the official Node image (multi-platform index SHA-256 `57701ab7c5e907b8a28c043c4ae5dad66156fc2016bc05602f07d688cf2c0202`). The Docker registry connection was intermittent, so the base layers were downloaded in parts, checked against their manifest digests and loaded into Docker locally. The build used network access for npm. Runtime verification requires none. The image tag may change over time.

See [reproduction steps](../README.md#docker-and-reproducible-checks). The automated Node test suite uses a local fixture for failure handling. Its responses are excluded from both live receipts.

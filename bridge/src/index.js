#!/usr/bin/env node
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { CallToolRequestSchema, ListToolsRequestSchema, SUPPORTED_PROTOCOL_VERSIONS,
  McpError, ErrorCode } from '@modelcontextprotocol/sdk/types.js';
import pkg from '../package.json' with { type: 'json' };
import { desktop, protocols } from './desktop.js';
import { tools, valid } from './tools.js';

const info = { name: pkg.name, version: pkg.version };
const server = new Server(info, { capabilities: { tools: { listChanged: false } } });
server.setRequestHandler(ListToolsRequestSchema, () => ({ tools }));
server.setRequestHandler(CallToolRequestSchema, async ({ params }, { signal }) => {
  const { name, arguments: args = {} } = params;
  if (!valid(name, args)) throw new McpError(ErrorCode.InvalidParams, 'Unknown tool or invalid arguments');
  const data = name === 'bridge_version'
    ? { ...info, stdioProtocols: SUPPORTED_PROTOCOL_VERSIONS, desktopProtocols: protocols }
    : await desktop(name, args, info, signal);
  return {
    content: [{ type: 'text', text: JSON.stringify(data) }],
    structuredContent: data,
    isError: name !== 'bridge_status' && data.connected === false
  };
});
await server.connect(new StdioServerTransport());

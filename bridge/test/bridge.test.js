import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { forwarded } from '../src/tools.js';

const secret = randomUUID();
const entry = fileURLToPath(new URL('../src/index.js', import.meta.url));

async function launch(t, port, token = secret) {
  const env = port ? { AIXSALES_BRIDGE_PORT: String(port), AIXSALES_BRIDGE_TOKEN: token } : {};
  const transport = new StdioClientTransport({ command: process.execPath, args: [entry], env, stderr: 'pipe' });
  let logs = '';
  transport.stderr.on('data', data => { logs += data; });
  const client = new Client({ name: 'test', version: '1' });
  t.after(async () => {
    await client.close();
    assert.equal(logs, '');
  });
  await client.connect(transport);
  return client;
}

async function invoke(client, name, args = {}, fail = false) {
  const res = await client.callTool({ name, arguments: args });
  assert.equal(JSON.stringify(res).includes(secret), false);
  assert.equal(res.isError, fail);
  assert.deepEqual(JSON.parse(res.content[0].text), res.structuredContent);
  return res.structuredContent;
}

test('offline discovery and disconnected diagnostics', async t => {
  const client = await launch(t);
  const { tools } = await client.listTools();
  assert.deepEqual(tools.map(t => t.name), ['bridge_version', 'bridge_status', 'meta_get', 'meta_capabilities']);
  assert.ok(tools.every(t => t.annotations.readOnlyHint && t.annotations.destructiveHint === false));
  assert.ok((await invoke(client, 'bridge_version')).stdioProtocols.includes('2025-11-25'));
  assert.deepEqual(await invoke(client, 'bridge_status'), { connected: false, code: 'configuration_required' });
  for (const name of forwarded.keys()) {
    assert.equal((await invoke(client, name, {}, true)).code, 'configuration_required');
  }
});

test('configuration rejects URLs, header injection and unavailable ports', async t => {
  for (const [port, token, code] of [['http://example.org', secret, 'invalid_port'],
    [18631, 'a\nb', 'invalid_token']]) {
    assert.equal((await invoke(await launch(t, port, token), 'bridge_status')).code, code);
  }
  const server = createServer();
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const port = server.address().port;
  await new Promise(resolve => server.close(resolve));
  assert.equal((await invoke(await launch(t, port), 'meta_get', {}, true)).code, 'unreachable');
});

test('strict allowlist, protocol checks, redaction and forwarding', async t => {
  let mode = 'ok';
  const requests = [];
  const server = createServer(async (req, res) => {
    let body = '';
    for await (const chunk of req) body += chunk;
    const { method, id, params } = JSON.parse(body);
    requests.push(method);
    assert.equal(req.method, 'POST');
    assert.equal(req.url, '/mcp');
    assert.equal(req.headers.authorization, 'Bearer ' + secret);
    if (mode === '401') return res.writeHead(401).end(secret);
    if (mode === 'redirect') return res.writeHead(307, { Location: '/other' }).end();
    if (mode === 'oversized') return res.end('x'.repeat(8388609));
    if (mode === 'malformed') return res.writeHead(200, { 'Content-Type': 'application/json' }).end(secret);
    const send = result => res.writeHead(200, { 'Content-Type': 'application/json' })
      .end(JSON.stringify({ jsonrpc: '2.0', id: mode === 'id' ? 999 : id, result }));
    if (method === 'initialize') {
      res.setHeader('Mcp-Session-Id', 'test-session');
      return send({ serverInfo: { name: mode === 'identity' ? 'other' : 'aixsales-desktop', version: '1.0.139' },
        protocolVersion: mode === 'protocol' ? 'future' : '2025-11-25', capabilities: { tools: {} } });
    }
    assert.equal(req.headers['mcp-session-id'], 'test-session');
    assert.equal(req.headers['mcp-protocol-version'], '2025-11-25');
    if (method === 'notifications/initialized') return res.writeHead(202).end();
    if (method === 'tools/list') {
      const tools = structuredClone([...forwarded.values()]);
      if (mode === 'write') tools[0].annotations.readOnlyHint = false;
      if (mode === 'schema') tools[1].inputSchema.properties = {};
      if (mode === 'duplicate') tools.push(tools[0]);
      return send({ tools });
    }
    assert.equal(method, 'tools/call');
    assert.deepEqual(params, { name: 'meta_capabilities', arguments: { module: 'statistics' } });
    const data = { items: [mode === 'leak' ? secret : 'test'] };
    send({ isError: mode === 'rejected', structuredContent: data,
      content: [{ type: 'text', text: mode === 'mismatch' ? '{}' : JSON.stringify(data) }] });
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => server.close());
  const client = await launch(t, server.address().port);
  for (const [name, args] of [['tasks_submit', {}], ['constructor', {}], ['bridge_status', { url: 'x' }],
    ['meta_get', { loaded_skill: {} }], ['meta_get', { client_request_id: 'x' }],
    ['meta_capabilities', { module: 'unknown' }]]) {
    await assert.rejects(client.callTool({ name, arguments: args }), { code: -32602 });
  }
  assert.deepEqual(requests, []);
  assert.equal((await invoke(client, 'bridge_status')).connected, true);
  assert.deepEqual(requests, ['initialize', 'notifications/initialized', 'tools/list']);
  for (const [scenario, code] of Object.entries({
    '401': 'authorization_failed', redirect: 'http_error', oversized: 'response_too_large',
    malformed: 'invalid_response', id: 'invalid_response', identity: 'incompatible_desktop',
    protocol: 'incompatible_desktop', write: 'incompatible_desktop',
    schema: 'incompatible_desktop', duplicate: 'incompatible_desktop'
  })) {
    mode = scenario;
    assert.equal((await invoke(client, 'meta_get', {}, true)).code, code, mode);
  }
  assert.ok(!requests.includes('tools/call'));
  for (const [scenario, code] of Object.entries({
    leak: 'unsafe_response', rejected: 'desktop_tool_failed', mismatch: 'invalid_response'
  })) {
    mode = scenario;
    assert.equal((await invoke(client, 'meta_capabilities', { module: 'statistics' }, true)).code, code);
  }
  mode = 'ok';
  assert.deepEqual(await invoke(client, 'meta_capabilities', { module: 'statistics' }), { items: ['test'] });
});

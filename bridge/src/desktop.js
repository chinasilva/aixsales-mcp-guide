import { request } from 'node:http';
import { isDeepStrictEqual } from 'node:util';
import { forwarded } from './tools.js';

export const protocols = ['2025-11-25', '2025-06-18', '2025-03-26'];
const limit = 8 * 1024 * 1024;
class Failure extends Error {}
const check = (ok, code = 'invalid_response') => { if (!ok) throw new Failure(code); };

function config(env) {
  const port = env.AIXSALES_BRIDGE_PORT;
  const token = env.AIXSALES_BRIDGE_TOKEN;
  check(port && token, 'configuration_required');
  check(/^[1-9][0-9]{3,4}$/.test(port) && +port >= 1024 && +port <= 65535, 'invalid_port');
  check(/^[!-~]{1,4096}$/.test(token), 'invalid_token');
  return { port: +port, token };
}

// AIXSales uses single JSON responses to Streamable HTTP POSTs. Never follow
// redirects or use a proxy, and never include upstream errors in diagnostics.
async function post(connection, method, params, id) {
  const { headers, port, signal } = connection;
  const response = await new Promise((resolve, reject) => {
    const req = request({
      hostname: '127.0.0.1', port, path: '/mcp', method: 'POST',
      agent: false, headers, signal
    }, resolve);
    req.on('error', reject);
    req.end(JSON.stringify({ jsonrpc: '2.0', method, id, params }));
  });
  try {
    const status = response.statusCode;
    check(status !== 401 && status !== 403, 'authorization_failed');
    check(status === (id === undefined ? 202 : 200), 'http_error');
    let size = 0;
    const chunks = [];
    for await (const chunk of response) {
      size += chunk.length;
      check(size <= limit, 'response_too_large');
      chunks.push(chunk);
    }
    if (id === undefined) return check(size === 0);
    check(/^application\/json(?:;|$)/i.test(response.headers['content-type'] ?? ''));
    const message = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    check(message?.jsonrpc === '2.0' && message.id === id && !('error' in message) &&
      message.result && typeof message.result === 'object' && !Array.isArray(message.result));
    const session = response.headers['mcp-session-id'];
    if (method === 'initialize' && session !== undefined) {
      check(/^[!-~]+$/.test(session));
      headers['MCP-Session-Id'] = session;
    }
    return message.result;
  } finally {
    response.destroy();
  }
}

async function connect(connection, clientInfo) {
  const init = await post(connection, 'initialize', {
    protocolVersion: protocols[0], capabilities: {}, clientInfo
  }, 1);
  check(init.serverInfo?.name === 'aixsales-desktop' &&
    typeof init.serverInfo.version === 'string' && /^\d+\.\d+\.\d+$/.test(init.serverInfo.version) &&
    protocols.includes(init.protocolVersion) && init.capabilities?.tools, 'incompatible_desktop');
  connection.headers['MCP-Protocol-Version'] = init.protocolVersion;
  await post(connection, 'notifications/initialized', {});
  const discovery = await post(connection, 'tools/list', {}, 2);
  check(Array.isArray(discovery.tools) && discovery.nextCursor === undefined, 'incompatible_desktop');
  for (const [name, expected] of forwarded) {
    const matches = discovery.tools.filter(t => t.name === name);
    const hints = matches[0]?.annotations;
    check(matches.length === 1 && hints?.readOnlyHint === true && hints.destructiveHint === false &&
      isDeepStrictEqual(matches[0].inputSchema, expected.inputSchema), 'incompatible_desktop');
  }
  return { desktopVersion: init.serverInfo.version, protocol: init.protocolVersion };
}

export async function desktop(name, args, clientInfo, signal) {
  const deadline = AbortSignal.timeout(10000);
  try {
    const { port, token } = config(process.env);
    const connection = {
      port, signal: AbortSignal.any([deadline, signal]),
      headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json',
        Accept: 'application/json, text/event-stream' }
    };
    const info = await connect(connection, clientInfo);
    if (name === 'bridge_status') return { connected: true, ...info };
    check(forwarded.has(name), 'unknown_tool');
    const result = await post(connection, 'tools/call', { name, arguments: args }, 3);
    check(result.isError === false, 'desktop_tool_failed');
    const data = result.structuredContent;
    check(data && typeof data === 'object' && !Array.isArray(data) &&
      result.content?.[0]?.type === 'text' && isDeepStrictEqual(JSON.parse(result.content[0].text), data));
    check(!JSON.stringify(data).includes(token), 'unsafe_response');
    return data;
  } catch (error) {
    if (error instanceof Failure) return { connected: false, code: error.message };
    const code = deadline.aborted ? 'timeout' : signal.aborted ? 'cancelled' :
      ['ECONNREFUSED', 'ECONNRESET', 'EPIPE'].includes(error.code) ? 'unreachable' : 'invalid_response';
    return { connected: false, code };
  }
}

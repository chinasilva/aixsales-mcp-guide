import Ajv from 'ajv';

const object = (properties = {}) => ({ type: 'object', properties, additionalProperties: false });
const part = '(?:0|[1-9][0-9]{0,8})';
const hash = { type: 'string', pattern: '[0-9a-f]{64}' };
const identity = {
  ...object({
    skill_version: { type: 'string', pattern: [part, part, part].join('\\.') },
    api_version: { type: 'integer' },
    contract_digest: hash,
    content_sha256: hash
  }),
  description: '当前加载的 skill-manifest.json 中的四项标识。版本号和契约摘要须与会话加载的 SKILL.md 一致。',
  required: ['skill_version', 'api_version', 'contract_digest', 'content_sha256']
};

function tool(name, description, inputSchema = object()) {
  return {
    name, description, inputSchema,
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false }
  };
}

export const forwarded = new Map([
  tool('meta_get', 'Read the connected Windows desktop version, license flag and operation catalog. Supply loaded_skill from the installed manifest to check compatibility. Requires local desktop access.',
    object({ loaded_skill: identity })),
  tool('meta_capabilities', 'List capability definitions on the connected Windows desktop. Optionally filter by module. This does not fetch accounts, tasks or statistics. Requires local desktop access.',
    object({ module: { type: 'string', enum: ['accounts', 'proxies', 'tasks', 'statistics'] } }))
].map(item => [item.name, item]));

export const tools = [
  tool('bridge_version', 'Report the installed Bridge version and supported MCP protocol versions offline.'),
  tool('bridge_status', 'Check local configuration and, when configured, authenticate to the desktop and verify its two read-only metadata tools. No desktop tools are called.'),
  ...forwarded.values()
];

const ajv = new Ajv({ ownProperties: true });
const validators = new Map(tools.map(t => [t.name, ajv.compile(t.inputSchema)]));

export function valid(name, args) {
  if (!validators.get(name)?.(args)) return false;
  // The desktop uses full matches for the manifest patterns.
  const id = args.loaded_skill;
  return !id || (id.content_sha256.length === 64 && id.contract_digest.length === 64 &&
    new RegExp('^' + identity.properties.skill_version.pattern + '$').test(id.skill_version) &&
    Number.isSafeInteger(id.api_version));
}

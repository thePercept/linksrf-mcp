import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { playbooks } from './playbooks.js';
import { CallToolRequestSchema, ListToolsRequestSchema, ListPromptsRequestSchema, GetPromptRequestSchema } from '@modelcontextprotocol/sdk/types.js';
import type { RemoteTools } from './remote.js';
import { SafeRemoteError } from './remote.js';
import { CONTENT_NOTICE, toolDefinitions, validateToolCall } from './tools.js';

export function createBridge(remote: RemoteTools): Server {
  const server = new Server({ name: 'linksrf-mcp', version: '0.1.0' }, {
    capabilities: { tools: { listChanged: false }, prompts: { listChanged: false } },
    instructions: `Read-only access to the connected LinksRF account. Start with get_dashboard_capabilities. Use get_dashboard_insights for trends and get_content_insights for a selected item. Paid-plan access, ownership, revocation and analytics quotas are enforced by LinksRF on every remote request. ${CONTENT_NOTICE}`
  });
  server.setRequestHandler(ListPromptsRequestSchema, async request => {
    if (request.params?.cursor !== undefined) throw new Error('Prompt pagination is unsupported');
    return { prompts: playbooks.map(([name,description]) => ({name,description})) };
  });
  server.setRequestHandler(GetPromptRequestSchema, async request => {
    const match = playbooks.find(([name]) => name === request.params.name);
    if (!match || Object.keys(request.params.arguments ?? {}).length) throw new Error('Unsupported prompt');
    return {description:match[1],messages:[{role:'user',content:{type:'text',text:match[2] + ' ' + CONTENT_NOTICE}}]};
  });
  server.setRequestHandler(ListToolsRequestSchema, async request => {
    if (request.params?.cursor !== undefined) throw new Error('Tool pagination is unsupported');
    return { tools: toolDefinitions() };
  });
  server.setRequestHandler(CallToolRequestSchema, async request => {
    try {
      const input = validateToolCall(request.params.name, request.params.arguments ?? {});
      return await remote.call(input.name, input.arguments);
    } catch (error) {
      return { content: [{ type: 'text' as const, text: error instanceof SafeRemoteError ? error.message : 'The read-only tool request is invalid or unavailable.' }], isError: true };
    }
  });
  return server;
}

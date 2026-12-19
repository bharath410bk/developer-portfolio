import {
  ORIGIN,
  PORTFOLIO_PROFILE,
  PROJECTS,
  PRICING_TIERS,
  LLMS_TXT,
  AUTH_MD,
  PRICING_MD,
  API_MD,
} from './content.js';

const READ_ONLY_ANNOTATIONS = {
  readOnlyHint: true,
  destructiveHint: false,
  idempotentHint: true,
  openWorldHint: false,
};

const PRODUCT_TOOLS = [
  {
    name: 'get_portfolio_profile',
    description: 'Get Bharath Kumar AR S developer profile, skills, company, and contact info.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
    annotations: READ_ONLY_ANNOTATIONS,
  },
  {
    name: 'list_projects',
    description: 'List featured software projects, optionally filtered by keyword.',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'Optional keyword filter.' },
      },
      additionalProperties: false,
    },
    annotations: READ_ONLY_ANNOTATIONS,
  },
  {
    name: 'get_service_pricing',
    description: 'Get transparent web development and consulting pricing tiers in USD.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
    annotations: READ_ONLY_ANNOTATIONS,
  },
];

const DOCS_TOOLS = [
  {
    name: 'list_docs',
    description: 'List available documentation pages for portfolio.sathyamusicalstudio.in.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
    annotations: READ_ONLY_ANNOTATIONS,
  },
  {
    name: 'read_doc',
    description: 'Read a documentation page by key (llms, api, pricing, auth).',
    inputSchema: {
      type: 'object',
      properties: {
        doc: { type: 'string', enum: ['llms', 'api', 'pricing', 'auth'] },
      },
      required: ['doc'],
      additionalProperties: false,
    },
    annotations: READ_ONLY_ANNOTATIONS,
  },
];

function rpcResult(id, result) {
  return { jsonrpc: '2.0', id: id ?? null, result };
}

function rpcError(id, code, message) {
  return { jsonrpc: '2.0', id: id ?? null, error: { code, message } };
}

export async function handleMcpRequest(request, isDocsServer, headers) {
  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json(rpcError(null, -32700, 'Parse error: expected JSON-RPC 2.0 body.'), {
      status: 400,
      headers,
    });
  }

  const { id, method, params = {} } = body || {};

  if (method === 'initialize') {
    return Response.json(
      rpcResult(id, {
        protocolVersion: '2025-03-26',
        capabilities: { tools: { listChanged: false } },
        serverInfo: {
          name: isDocsServer ? 'portfolio-docs-mcp' : 'portfolio-mcp',
          version: '1.0.0',
        },
      }),
      { headers }
    );
  }

  if (method === 'notifications/initialized') {
    return new Response(null, { status: 202, headers });
  }

  if (method === 'tools/list') {
    return Response.json(
      rpcResult(id, { tools: isDocsServer ? DOCS_TOOLS : PRODUCT_TOOLS }),
      { headers }
    );
  }

  if (method === 'tools/call') {
    const name = params?.name;
    const args = params?.arguments || {};

    if (isDocsServer) {
      if (name === 'list_docs') {
        return Response.json(
          rpcResult(id, {
            content: [
              {
                type: 'text',
                text: JSON.stringify([
                  { key: 'llms', url: `${ORIGIN}/llms.txt` },
                  { key: 'api', url: `${ORIGIN}/api.md` },
                  { key: 'pricing', url: `${ORIGIN}/pricing.md` },
                  { key: 'auth', url: `${ORIGIN}/auth.md` },
                ]),
              },
            ],
          }),
          { headers }
        );
      }
      if (name === 'read_doc') {
        const docsMap = { llms: LLMS_TXT, api: API_MD, pricing: PRICING_MD, auth: AUTH_MD };
        const text = docsMap[args.doc];
        if (!text) {
          return Response.json(rpcError(id, -32602, `Unknown doc "${args.doc}".`), {
            status: 400,
            headers,
          });
        }
        return Response.json(rpcResult(id, { content: [{ type: 'text', text }] }), { headers });
      }
    } else {
      if (name === 'get_portfolio_profile') {
        return Response.json(
          rpcResult(id, { content: [{ type: 'text', text: JSON.stringify(PORTFOLIO_PROFILE) }] }),
          { headers }
        );
      }
      if (name === 'list_projects') {
        const q = String(args.query || '').trim().toLowerCase();
        const projects = q
          ? PROJECTS.filter(
              (p) => p.title.toLowerCase().includes(q) || p.description.toLowerCase().includes(q)
            )
          : PROJECTS;
        return Response.json(
          rpcResult(id, { content: [{ type: 'text', text: JSON.stringify({ count: projects.length, projects }) }] }),
          { headers }
        );
      }
      if (name === 'get_service_pricing') {
        return Response.json(
          rpcResult(id, {
            content: [{ type: 'text', text: JSON.stringify({ currency: 'USD', tiers: PRICING_TIERS }) }],
          }),
          { headers }
        );
      }
    }

    return Response.json(rpcError(id, -32601, `Unknown tool "${name}".`), {
      status: 404,
      headers,
    });
  }

  return Response.json(rpcError(id, -32601, `Method "${method}" not found.`), {
    status: 404,
    headers,
  });
}

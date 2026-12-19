import {
  ORIGIN,
  PORTFOLIO_PROFILE,
  PROJECTS,
  PRICING_TIERS,
  OPENAPI_SPEC,
  LLMS_TXT,
  DOCS_LLMS_TXT,
  API_LLMS_TXT,
  PRICING_LLMS_TXT,
  INDEX_MD,
  PRICING_MD,
  API_MD,
  DOCS_MD,
  MCP_MD,
  AUTH_MD,
  PORTFOLIO_SKILL_MD,
  renderPageHtml,
} from './content.js';
import { handleMcpRequest } from './mcp.js';

const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  'X-Robots-Tag': 'index, follow, noai, noimageai',
};

const BASE_LINK_HEADER = [
  '</sitemap.xml>; rel="sitemap"',
  '</openapi.json>; rel="service-desc"; type="application/openapi+json"',
  '</.well-known/api-catalog>; rel="api-catalog"; type="application/linkset+json"',
  '</llms.txt>; rel="describedby"; type="text/plain"',
];

const AI_USER_AGENTS = ['ChatGPT-User', 'Claude-User', 'Perplexity-User'];

function pageLinkHeader(mdPath) {
  return [...BASE_LINK_HEADER, `<${mdPath}>; rel="alternate"; type="text/markdown"`].join(', ');
}

function shouldServeMarkdown(request) {
  const accept = (request.headers.get('Accept') || '').toLowerCase();
  if (accept.includes('text/markdown')) return true;

  const ua = request.headers.get('User-Agent') || '';
  const isUserTriggeredAgent = AI_USER_AGENTS.some((bot) => ua.includes(bot));
  if (isUserTriggeredAgent && !accept.includes('text/html')) {
    return true;
  }
  return false;
}

function markdownResponse(text, mdPath, includeNegotiationHeaders = false) {
  const headers = {
    'Content-Type': 'text/markdown; charset=utf-8',
    'Cache-Control': 'no-cache',
    Link: pageLinkHeader(mdPath),
    ...SECURITY_HEADERS,
  };
  if (includeNegotiationHeaders) {
    headers.Vary = 'Accept, User-Agent';
  }
  return new Response(text, { headers });
}

function htmlResponse(html, mdPath, includeNegotiationHeaders = false) {
  const headers = {
    'Content-Type': 'text/html; charset=utf-8',
    'Cache-Control': 'no-cache',
    Link: pageLinkHeader(mdPath),
    ...SECURITY_HEADERS,
  };
  if (includeNegotiationHeaders) {
    headers.Vary = 'Accept, User-Agent';
  }
  return new Response(html, { headers });
}

function jsonResponse(data, status = 200, extraHeaders = {}) {
  return Response.json(data, {
    status,
    headers: {
      'Cache-Control': 'no-store',
      ...SECURITY_HEADERS,
      ...extraHeaders,
    },
  });
}

function withResponseHeaders(response, pathname, mdPath = '/index.md') {
  const headers = new Headers(response.headers);
  for (const [key, value] of Object.entries(SECURITY_HEADERS)) {
    headers.set(key, value);
  }

  const contentType = headers.get('Content-Type') || '';
  if (pathname.startsWith('/assets/')) {
    headers.set('Cache-Control', 'public, max-age=31536000, immutable');
  } else if (contentType.includes('text/html')) {
    headers.set('Cache-Control', 'no-cache');
    headers.set('Vary', 'Accept, User-Agent');
    headers.set('Link', pageLinkHeader(mdPath));
  }

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

async function sha256Hex(text) {
  const data = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

function isHtmlNavigation(request, pathname) {
  const accept = request.headers.get('Accept') || '';
  const hasExtension = /\.[a-zA-Z0-9]+$/.test(pathname);
  return !hasExtension && accept.includes('text/html');
}

const PRICING_HTML = renderPageHtml({
  title: 'Pricing & Services | Bharath Kumar AR S',
  description: 'Transparent web development, ASP.NET Core, WordPress, React, and Cloudflare Workers pricing from Bharath Kumar AR S.',
  canonicalPath: '/pricing',
  mdPath: '/pricing.md',
  bodyHtml: `
    <h1>Web Development Services &amp; Pricing</h1>
    <p>Transparent project and hourly rates by Bharath Kumar AR S for websites, ASP.NET Core backends, WordPress platforms, React interfaces, and Cloudflare Workers deployments.</p>
    <h2>Starter Website — $250 USD</h2>
    <p>Responsive portfolio or WordPress site, semantic SEO metadata, contact integration, and Cloudflare Workers deployment.</p>
    <h2>Full-Stack Web Application — $600 USD</h2>
    <p>End-to-end React or ASP.NET Core application with REST APIs, SQL database schema, and production CI/CD.</p>
    <h2>Hourly Consulting — $40 USD / hr</h2>
    <p>Targeted debugging, WordPress maintenance, performance optimization, and Cloudflare Workers migration support.</p>
    <p>Machine-readable pricing: <a href="/api/v1/pricing">/api/v1/pricing</a> | <a href="/pricing.md">/pricing.md</a></p>
    <script type="application/ld+json">${JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Service',
      name: 'Web Development & Software Consulting',
      serviceType: 'Web Development',
      provider: { '@type': 'Person', name: 'Bharath Kumar AR S', url: ORIGIN },
      offers: PRICING_TIERS.map((tier) => ({
        '@type': 'Offer',
        name: tier.name,
        description: tier.description,
        price: String(tier.price),
        priceCurrency: tier.currency,
        url: `${ORIGIN}/pricing`,
      })),
    })}</script>
  `,
});

const API_HTML = renderPageHtml({
  title: 'Bharath Kumar AR S Portfolio API | REST & OpenAPI Docs',
  description: 'Public REST API documentation, authentication guide, and OpenAPI 3.1 specification for portfolio.sathyamusicalstudio.in.',
  canonicalPath: '/api',
  mdPath: '/api.md',
  bodyHtml: `
    <h1>Bharath Kumar AR S Portfolio API Documentation</h1>
    <p>Programmatic REST access to developer profile, featured projects, and service pricing. View the <a href="/openapi.json">OpenAPI 3.1 Specification</a> or <a href="/auth.md">Agent Auth Guide</a>.</p>
    <h2>Endpoints</h2>
    <ul>
      <li><code>GET /api/health</code> — Service health check</li>
      <li><code>GET /api/v1/profile</code> — Developer profile and skills</li>
      <li><code>GET /api/v1/projects?q=library</code> — Featured projects</li>
      <li><code>GET /api/v1/pricing</code> — Service pricing tiers in USD</li>
      <li><code>GET /api/v1/protected</code> — Demonstrates RFC 9728 401 WWW-Authenticate discovery</li>
    </ul>
    <h2>Example Request</h2>
    <pre>curl -s ${ORIGIN}/api/v1/projects?q=library</pre>
  `,
});

const DOCS_HTML = renderPageHtml({
  title: 'Developer & Agent Documentation | Bharath Kumar AR S',
  description: 'Documentation for REST APIs, OpenAPI, MCP servers, WebMCP tools, and agent authentication on portfolio.sathyamusicalstudio.in.',
  canonicalPath: '/docs',
  mdPath: '/docs.md',
  bodyHtml: `
    <h1>Developer &amp; Agent Documentation</h1>
    <p>Architecture and integration reference for <code>portfolio.sathyamusicalstudio.in</code>.</p>
    <h2>Integrations</h2>
    <ul>
      <li><a href="/api">REST API Reference</a> &amp; <a href="/openapi.json">OpenAPI 3.1 Spec</a></li>
      <li><a href="/mcp">Product MCP Server</a> &amp; <a href="/docs/mcp">Docs MCP Server</a></li>
      <li><a href="/auth.md">Agent Auth Guide (WorkOS auth.md)</a></li>
      <li><a href="/llms.txt">llms.txt</a> &amp; <a href="/docs/llms.txt">docs/llms.txt</a></li>
    </ul>
  `,
});

const MCP_HTML = renderPageHtml({
  title: 'Portfolio MCP Server | Bharath Kumar AR S',
  description: 'Streamable HTTP Model Context Protocol (MCP) server for Bharath Kumar AR S portfolio tools.',
  canonicalPath: '/mcp',
  mdPath: '/mcp.md',
  bodyHtml: `
    <h1>Portfolio MCP Server</h1>
    <p>Streamable HTTP JSON-RPC 2.0 endpoint: <code>POST ${ORIGIN}/mcp</code></p>
    <p>Documentation MCP Server: <code>POST ${ORIGIN}/docs/mcp</code></p>
    <h2>Tools</h2>
    <ul>
      <li><code>get_portfolio_profile</code> — Retrieve developer bio, skills, and contact links</li>
      <li><code>list_projects</code> — List or filter featured projects</li>
      <li><code>get_service_pricing</code> — Retrieve service packages in USD</li>
    </ul>
  `,
});

const DOCS_MCP_HTML = renderPageHtml({
  title: 'Portfolio Docs MCP Server | Bharath Kumar AR S',
  description: 'Streamable HTTP Model Context Protocol (MCP) server for querying portfolio documentation.',
  canonicalPath: '/docs/mcp',
  mdPath: '/docs.md',
  bodyHtml: `
    <h1>Portfolio Docs MCP Server</h1>
    <p>Streamable HTTP JSON-RPC 2.0 endpoint: <code>POST ${ORIGIN}/docs/mcp</code></p>
    <h2>Tools</h2>
    <ul>
      <li><code>list_docs</code> — List available documentation pages</li>
      <li><code>read_doc</code> — Read <code>llms</code>, <code>api</code>, <code>pricing</code>, or <code>auth</code> documentation</li>
    </ul>
  `,
});

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const { pathname } = url;

    // 1. Static text/markdown & discovery files
    if (pathname === '/llms.txt') {
      return new Response(LLMS_TXT, {
        headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-cache', ...SECURITY_HEADERS },
      });
    }
    if (pathname === '/docs/llms.txt') {
      return new Response(DOCS_LLMS_TXT, {
        headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-cache', ...SECURITY_HEADERS },
      });
    }
    if (pathname === '/api/llms.txt') {
      return new Response(API_LLMS_TXT, {
        headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-cache', ...SECURITY_HEADERS },
      });
    }
    if (pathname === '/pricing/llms.txt') {
      return new Response(PRICING_LLMS_TXT, {
        headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-cache', ...SECURITY_HEADERS },
      });
    }

    if (pathname === '/index.md') return markdownResponse(INDEX_MD, '/index.md');
    if (pathname === '/pricing.md') return markdownResponse(PRICING_MD, '/pricing.md');
    if (pathname === '/api.md') return markdownResponse(API_MD, '/api.md');
    if (pathname === '/docs.md') return markdownResponse(DOCS_MD, '/docs.md');
    if (pathname === '/mcp.md') return markdownResponse(MCP_MD, '/mcp.md');
    if (pathname === '/auth.md') return markdownResponse(AUTH_MD, '/auth.md');

    if (pathname === '/openapi.json') {
      return jsonResponse(OPENAPI_SPEC, 200, { 'Cache-Control': 'no-cache' });
    }

    // 2. Well-Known Discovery Endpoints
    if (pathname === '/.well-known/oauth-protected-resource') {
      return jsonResponse({
        resource: ORIGIN,
        authorization_servers: [ORIGIN],
        bearer_methods_supported: ['header'],
        scopes_supported: ['portfolio:read'],
      });
    }

    if (pathname === '/.well-known/oauth-authorization-server') {
      return jsonResponse({
        issuer: ORIGIN,
        token_endpoint: `${ORIGIN}/api/auth/token`,
        response_types_supported: ['token'],
        grant_types_supported: ['client_credentials'],
        scopes_supported: ['portfolio:read'],
        agent_auth: {
          skill: `${ORIGIN}/auth.md`,
          identity_endpoint: `${ORIGIN}/api/auth/identity`,
          identity_types_supported: ['anonymous'],
        },
      });
    }

    if (pathname === '/.well-known/api-catalog') {
      return Response.json(
        {
          linkset: [
            {
              anchor: `${ORIGIN}/api`,
              'service-desc': [{ href: `${ORIGIN}/openapi.json`, type: 'application/openapi+json' }],
              'service-doc': [{ href: `${ORIGIN}/docs`, type: 'text/html' }],
              status: [{ href: `${ORIGIN}/api/health`, type: 'application/json' }],
            },
          ],
        },
        {
          headers: {
            'Content-Type': 'application/linkset+json;profile="https://www.rfc-editor.org/info/rfc9727"',
            'Cache-Control': 'no-cache',
            ...SECURITY_HEADERS,
          },
        }
      );
    }

    if (pathname === '/.well-known/agent-skills/portfolio-skill.md') {
      return markdownResponse(PORTFOLIO_SKILL_MD, '/.well-known/agent-skills/portfolio-skill.md');
    }

    if (pathname === '/.well-known/agent-skills/index.json') {
      const digest = await sha256Hex(PORTFOLIO_SKILL_MD);
      return jsonResponse({
        $schema: 'https://schemas.agentskills.io/discovery/0.2.0/schema.json',
        skills: [
          {
            name: 'bharath-developer-portfolio',
            description: 'Query Bharath Kumar AR S developer profile, featured projects, and service pricing.',
            type: 'skill-md',
            url: `${ORIGIN}/.well-known/agent-skills/portfolio-skill.md`,
            digest: `sha256:${digest}`,
          },
        ],
      });
    }

    if (pathname === '/.well-known/agent-card.json') {
      return jsonResponse({
        name: 'Bharath Kumar AR S Portfolio Agent',
        description: 'Developer portfolio, project catalog, and web development service pricing agent.',
        url: ORIGIN,
        version: '1.0.0',
        capabilities: { streaming: false, pushNotifications: false },
        defaultInputModes: ['text/plain', 'application/json'],
        defaultOutputModes: ['application/json', 'text/markdown'],
        skills: [
          {
            id: 'portfolio-info',
            name: 'Developer Profile & Projects',
            description: 'Retrieve skills, Syncfusion experience, featured projects, and service pricing.',
          },
        ],
      });
    }

    const aiCatalog = {
      servers: [
        {
          name: 'portfolio-mcp',
          description: 'Portfolio profile, projects, and pricing tools.',
          url: `${ORIGIN}/mcp`,
          transport: 'streamable-http',
          cardUrl: `${ORIGIN}/mcp/server-card`,
        },
        {
          name: 'portfolio-docs-mcp',
          description: 'Documentation and reference tools.',
          url: `${ORIGIN}/docs/mcp`,
          transport: 'streamable-http',
          cardUrl: `${ORIGIN}/docs/mcp/server-card`,
        },
      ],
    };

    if (
      pathname === '/.well-known/ai-catalog.json' ||
      pathname === '/.well-known/ard.json' ||
      pathname === '/.well-known/mcp/manifest.json'
    ) {
      return jsonResponse(aiCatalog);
    }

    if (pathname === '/mcp/server-card') {
      return jsonResponse({
        name: 'portfolio-mcp',
        description: 'Streamable HTTP MCP server for Bharath Kumar AR S portfolio.',
        url: `${ORIGIN}/mcp`,
        transport: 'streamable-http',
        tools: ['get_portfolio_profile', 'list_projects', 'get_service_pricing'],
      });
    }

    if (pathname === '/docs/mcp/server-card') {
      return jsonResponse({
        name: 'portfolio-docs-mcp',
        description: 'Streamable HTTP MCP server for portfolio documentation.',
        url: `${ORIGIN}/docs/mcp`,
        transport: 'streamable-http',
        tools: ['list_docs', 'read_doc'],
      });
    }

    if (pathname === '/.well-known/http-message-signatures-directory') {
      return jsonResponse({
        keys: [
          {
            kty: 'OKP',
            crv: 'Ed25519',
            kid: 'portfolio-bot-auth-2026',
            x: '11qYAYKxCrfVS_7TyWQHOg7hcvPapiMlrwIaaPcHURo',
            nbf: 1735689600,
            exp: 1893456000,
          },
        ],
      });
    }

    // 3. MCP Streamable HTTP Endpoints
    if (pathname === '/mcp' && request.method === 'POST') {
      return handleMcpRequest(request, false, SECURITY_HEADERS);
    }
    if (pathname === '/docs/mcp' && request.method === 'POST') {
      return handleMcpRequest(request, true, SECURITY_HEADERS);
    }

    // 4. REST API Endpoints
    if (pathname === '/api/health') {
      if (request.method !== 'GET' && request.method !== 'HEAD') {
        return jsonResponse(
          { error: 'method_not_allowed', message: 'Use GET or HEAD for /api/health.', hint: 'Send GET /api/health.' },
          405,
          { Allow: 'GET, HEAD' }
        );
      }
      return jsonResponse({
        ok: true,
        service: 'developer-portfolio',
        timestamp: new Date().toISOString(),
      });
    }

    if (pathname === '/api/v1/profile') {
      return jsonResponse(PORTFOLIO_PROFILE);
    }

    if (pathname === '/api/v1/projects') {
      const q = (url.searchParams.get('q') || '').trim().toLowerCase();
      const projects = q
        ? PROJECTS.filter(
            (p) => p.title.toLowerCase().includes(q) || p.description.toLowerCase().includes(q)
          )
        : PROJECTS;
      return jsonResponse({ count: projects.length, projects });
    }

    if (pathname === '/api/v1/pricing') {
      return jsonResponse({ currency: 'USD', tiers: PRICING_TIERS });
    }

    if (pathname === '/api/v1/protected') {
      const auth = request.headers.get('Authorization') || '';
      if (!auth.startsWith('Bearer ')) {
        return jsonResponse(
          {
            error: 'unauthorized',
            message: 'Bearer access token required for /api/v1/protected.',
            hint: `Discover auth endpoints via ${ORIGIN}/.well-known/oauth-protected-resource`,
          },
          401,
          {
            'WWW-Authenticate': `Bearer resource_metadata="${ORIGIN}/.well-known/oauth-protected-resource"`,
          }
        );
      }
      return jsonResponse({ ok: true, scope: 'portfolio:read' });
    }

    if (pathname === '/api/auth/identity') {
      return jsonResponse({
        identity_type: 'anonymous',
        scope: 'portfolio:read',
        resource: ORIGIN,
        issued_at: new Date().toISOString(),
      });
    }

    if (pathname.startsWith('/api/')) {
      return jsonResponse(
        {
          error: 'not_found',
          message: `API endpoint "${pathname}" does not exist.`,
          hint: `Inspect available endpoints at ${ORIGIN}/openapi.json`,
        },
        404
      );
    }

    // 5. Content-negotiated HTML/Markdown pages
    if (pathname === '/pricing' || pathname === '/pricing/') {
      return shouldServeMarkdown(request)
        ? markdownResponse(PRICING_MD, '/pricing.md', true)
        : htmlResponse(PRICING_HTML, '/pricing.md', true);
    }

    if (pathname === '/api' || pathname === '/api/') {
      return shouldServeMarkdown(request)
        ? markdownResponse(API_MD, '/api.md', true)
        : htmlResponse(API_HTML, '/api.md', true);
    }

    if (pathname === '/docs' || pathname === '/docs/') {
      return shouldServeMarkdown(request)
        ? markdownResponse(DOCS_MD, '/docs.md', true)
        : htmlResponse(DOCS_HTML, '/docs.md', true);
    }

    if (pathname === '/mcp' || pathname === '/mcp/') {
      return shouldServeMarkdown(request)
        ? markdownResponse(MCP_MD, '/mcp.md', true)
        : htmlResponse(MCP_HTML, '/mcp.md', true);
    }

    if (pathname === '/docs/mcp' || pathname === '/docs/mcp/') {
      return shouldServeMarkdown(request)
        ? markdownResponse(DOCS_MD, '/docs.md', true)
        : htmlResponse(DOCS_MCP_HTML, '/docs.md', true);
    }

    if (pathname === '/' && shouldServeMarkdown(request)) {
      return markdownResponse(INDEX_MD, '/index.md', true);
    }

    // 6. Static Assets & SPA Fallback
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return jsonResponse(
        { error: 'method_not_allowed', message: 'Only GET and HEAD are supported.', hint: 'Use GET.' },
        405,
        { Allow: 'GET, HEAD' }
      );
    }

    if (!env.ASSETS) {
      return jsonResponse({ error: 'server_error', message: 'ASSETS binding is not configured.' }, 500);
    }

    const assetResponse = await env.ASSETS.fetch(request);

    if (assetResponse.status === 404) {
      if (shouldServeMarkdown(request)) {
        const notFoundMd = `# 404 Not Found\n\nThe requested path \`${pathname}\` does not exist on ${ORIGIN}.\n\n## Helpful Resources\n- [Portfolio Home](${ORIGIN}/)\n- [Documentation](${ORIGIN}/docs)\n- [llms.txt](${ORIGIN}/llms.txt)\n- [Sitemap](${ORIGIN}/sitemap.xml)\n`;
        return new Response(notFoundMd, {
          status: 404,
          headers: {
            'Content-Type': 'text/markdown; charset=utf-8',
            Vary: 'Accept, User-Agent',
            'Cache-Control': 'no-cache',
            Link: pageLinkHeader('/index.md'),
            ...SECURITY_HEADERS,
          },
        });
      }

      const notFoundHtml = renderPageHtml({
        title: '404 Not Found | Bharath Kumar AR S',
        description: 'The requested resource was not found.',
        canonicalPath: '/',
        mdPath: '/index.md',
        bodyHtml: `<h1>404 — Page Not Found</h1><p>The requested path <code>${pathname}</code> does not exist. Try <a href="/">Home</a>, <a href="/docs">Docs</a>, <a href="/llms.txt">llms.txt</a>, or <a href="/sitemap.xml">sitemap.xml</a>.</p>`,
      });
      return new Response(notFoundHtml, {
        status: 404,
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          Vary: 'Accept, User-Agent',
          'Cache-Control': 'no-cache',
          Link: pageLinkHeader('/index.md'),
          ...SECURITY_HEADERS,
        },
      });
    }

    return withResponseHeaders(assetResponse, pathname, '/index.md');
  },
};

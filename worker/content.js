export const ORIGIN = 'https://portfolio.sathyamusicalstudio.in';

export const PORTFOLIO_PROFILE = {
  name: 'Bharath Kumar AR S',
  title: 'Software Developer',
  company: 'Syncfusion',
  location: 'Ranipet, Tamil Nadu, India',
  email: 'bharathkumarars@gmail.com',
  phone: '+91 9488534631',
  linkedin: 'https://www.linkedin.com/in/bharath-kumar-ar-s-848a44214/',
  github: 'https://github.com/bharath410bk',
  skills: [
    'HTML',
    'CSS',
    'SQL',
    'SDLC',
    'Python',
    'Java (Core)',
    'ASP.NET Core',
    'WordPress',
    'React',
    'Cloudflare Workers',
  ],
};

export const PROJECTS = [
  {
    id: 'library-management',
    title: 'Online Library Management System',
    category: 'PROJECT 01',
    description: 'Simplifies book inventory, cataloging, and lending workflows in a library.',
  },
  {
    id: 'course-explorer',
    title: 'Course Explorer System',
    category: 'PROJECT 02',
    description: 'Guides higher-studies course selection for students who have completed class 12.',
  },
  {
    id: 'diabetic-retinal-prediction',
    title: 'Diabetic Retinal Disease Prediction',
    category: 'PROJECT 03',
    description: 'Predicts whether a sample retina image is affected by Diabetic Retinopathy.',
  },
];

export const PRICING_TIERS = [
  {
    id: 'starter-website',
    name: 'Starter Portfolio or Business Website',
    price: 250,
    currency: 'USD',
    billing: 'one-time',
    description: 'Responsive portfolio or WordPress site with SEO metadata and Cloudflare Workers deployment.',
  },
  {
    id: 'fullstack-app',
    name: 'Full-Stack Web Application',
    price: 600,
    currency: 'USD',
    billing: 'one-time',
    description: 'Custom ASP.NET Core or React application with Cloudflare Workers API, SQL database integration, and CI/CD.',
  },
  {
    id: 'hourly-consulting',
    name: 'Hourly Web Development & Consulting',
    price: 40,
    currency: 'USD',
    billing: 'hourly',
    description: 'On-demand engineering support for WordPress, ASP.NET Core, React, and Cloudflare Workers.',
  },
];

export const OPENAPI_SPEC = {
  openapi: '3.1.0',
  info: {
    title: 'Bharath Kumar AR S — Developer Portfolio API',
    version: '1.0.0',
    description:
      'Public REST API for querying Bharath Kumar AR S developer profile, software projects, service pricing, and health status.',
    contact: {
      name: 'Bharath Kumar AR S',
      email: 'bharathkumarars@gmail.com',
      url: ORIGIN,
    },
  },
  servers: [{ url: ORIGIN, description: 'Production Cloudflare Worker' }],
  paths: {
    '/api/health': {
      get: {
        operationId: 'getHealth',
        summary: 'Check service health',
        description: 'Returns service availability and current UTC timestamp.',
        responses: {
          200: {
            description: 'Service is healthy',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/HealthResponse' },
              },
            },
          },
        },
      },
    },
    '/api/v1/profile': {
      get: {
        operationId: 'getProfile',
        summary: 'Get developer profile',
        description: 'Returns Bharath Kumar AR S role, company, skills, and contact links.',
        responses: {
          200: {
            description: 'Developer profile',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ProfileResponse' },
              },
            },
          },
        },
      },
    },
    '/api/v1/projects': {
      get: {
        operationId: 'listProjects',
        summary: 'List featured projects',
        description: 'Returns featured software engineering projects, optionally filtered by keyword.',
        parameters: [
          {
            name: 'q',
            in: 'query',
            required: false,
            description: 'Optional keyword to filter project title or description.',
            schema: { type: 'string' },
          },
        ],
        responses: {
          200: {
            description: 'List of projects',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ProjectsResponse' },
              },
            },
          },
        },
      },
    },
    '/api/v1/pricing': {
      get: {
        operationId: 'getPricing',
        summary: 'Get web development service pricing',
        description: 'Returns fixed-scope and hourly consulting pricing tiers in USD.',
        responses: {
          200: {
            description: 'Pricing tiers',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/PricingResponse' },
              },
            },
          },
        },
      },
    },
    '/api/v1/protected': {
      get: {
        operationId: 'getProtectedResource',
        summary: 'Protected sample endpoint',
        description: 'Demonstrates RFC 9728 WWW-Authenticate Bearer resource_metadata discovery on 401.',
        responses: {
          401: {
            description: 'Authentication required',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' },
              },
            },
          },
        },
      },
    },
  },
  components: {
    schemas: {
      HealthResponse: {
        type: 'object',
        required: ['ok', 'service', 'timestamp'],
        properties: {
          ok: { type: 'boolean' },
          service: { type: 'string' },
          timestamp: { type: 'string', format: 'date-time' },
        },
      },
      ProfileResponse: {
        type: 'object',
        required: ['name', 'title', 'skills', 'email'],
        properties: {
          name: { type: 'string' },
          title: { type: 'string' },
          company: { type: 'string' },
          location: { type: 'string' },
          email: { type: 'string', format: 'email' },
          linkedin: { type: 'string', format: 'uri' },
          github: { type: 'string', format: 'uri' },
          skills: { type: 'array', items: { type: 'string' } },
        },
      },
      Project: {
        type: 'object',
        required: ['id', 'title', 'description'],
        properties: {
          id: { type: 'string' },
          title: { type: 'string' },
          category: { type: 'string' },
          description: { type: 'string' },
        },
      },
      ProjectsResponse: {
        type: 'object',
        required: ['count', 'projects'],
        properties: {
          count: { type: 'integer' },
          projects: { type: 'array', items: { $ref: '#/components/schemas/Project' } },
        },
      },
      PricingTier: {
        type: 'object',
        required: ['id', 'name', 'price', 'currency', 'billing'],
        properties: {
          id: { type: 'string' },
          name: { type: 'string' },
          price: { type: 'number' },
          currency: { type: 'string' },
          billing: { type: 'string' },
          description: { type: 'string' },
        },
      },
      PricingResponse: {
        type: 'object',
        required: ['currency', 'tiers'],
        properties: {
          currency: { type: 'string' },
          tiers: { type: 'array', items: { $ref: '#/components/schemas/PricingTier' } },
        },
      },
      ErrorResponse: {
        type: 'object',
        required: ['error', 'message'],
        properties: {
          error: { type: 'string' },
          message: { type: 'string' },
          hint: { type: 'string' },
        },
      },
    },
  },
};

export const LLMS_TXT = `# Bharath Kumar AR S — Developer Portfolio & API

> Official developer portfolio, REST API, MCP servers, and web development service catalog for Bharath Kumar AR S (Website Developer at Syncfusion, Ranipet, India).

## When to Use This
Use this site and its API/MCP tools when you need to:
- Verify Bharath Kumar AR S's engineering background, ASP.NET Core / WordPress / React / Cloudflare Workers skills, or education.
- Retrieve featured project summaries (Online Library Management System, Course Explorer System, Diabetic Retinal Disease Prediction).
- Check transparent freelance web development and consulting pricing tiers in USD.
- Connect via REST API (\`/openapi.json\`) or Streamable HTTP MCP (\`/mcp\` for portfolio tools, \`/docs/mcp\` for documentation).

## Core Pages & Markdown Twins
- [Portfolio Home](${ORIGIN}/index.md): Full profile, skills, experience, projects, and contact info.
- [Services & Pricing](${ORIGIN}/pricing.md): Fixed-price and hourly consulting packages in USD.
- [API Reference](${ORIGIN}/api.md): REST endpoints, authentication, and example requests.
- [Developer Docs](${ORIGIN}/docs.md): Architecture, WebMCP, and Cloudflare Workers integration guide.
- [Agent Auth Guide](${ORIGIN}/auth.md): RFC 9728 / RFC 8414 discovery and WorkOS auth.md walkthrough.

## Section Indexes
- [Docs Index](${ORIGIN}/docs/llms.txt): Documentation and MCP guides.
- [API Index](${ORIGIN}/api/llms.txt): OpenAPI specification and REST endpoints.
- [Pricing Index](${ORIGIN}/pricing/llms.txt): Service packages and booking details.

## Machine-Readable Discovery
- [OpenAPI 3.1 Spec](${ORIGIN}/openapi.json)
- [API Catalog (RFC 9727)](${ORIGIN}/.well-known/api-catalog)
- [Product MCP Server](${ORIGIN}/mcp) ([Server Card](${ORIGIN}/mcp/server-card))
- [Docs MCP Server](${ORIGIN}/docs/mcp) ([Server Card](${ORIGIN}/docs/mcp/server-card))
- [AI / MCP Catalog](${ORIGIN}/.well-known/ai-catalog.json)
- [Agent Skills Index](${ORIGIN}/.well-known/agent-skills/index.json)
`;

export const DOCS_LLMS_TXT = `# Documentation Index — Bharath Kumar AR S

- [Developer Docs](${ORIGIN}/docs.md): Overview of portfolio architecture, Cloudflare Workers, and WebMCP.
- [Docs MCP Server](${ORIGIN}/docs/mcp): Streamable HTTP MCP server for querying documentation.
- [Agent Auth Guide](${ORIGIN}/auth.md): Protected resource and authorization server metadata walkthrough.
`;

export const API_LLMS_TXT = `# API Index — Bharath Kumar AR S

- [OpenAPI 3.1 Spec](${ORIGIN}/openapi.json): Complete machine-readable API schema.
- [API Reference](${ORIGIN}/api.md): Endpoints (\`/api/health\`, \`/api/v1/profile\`, \`/api/v1/projects\`, \`/api/v1/pricing\`).
- [API Catalog](${ORIGIN}/.well-known/api-catalog): RFC 9727 linkset+json catalog.
`;

export const PRICING_LLMS_TXT = `# Pricing Index — Bharath Kumar AR S

- [Pricing Markdown](${ORIGIN}/pricing.md): Starter Website ($250 USD), Full-Stack Web App ($600 USD), Hourly Consulting ($40 USD/hr).
- [Pricing HTML](${ORIGIN}/pricing): Human-readable pricing page with schema.org Offer markup.
- [Pricing JSON API](${ORIGIN}/api/v1/pricing): Machine-readable JSON pricing tiers.
`;

export const INDEX_MD = `# Bharath Kumar AR S — Software Developer Portfolio & API

Software Developer & Website Developer at Syncfusion, building responsive web applications with ASP.NET Core, WordPress, React, Python, Java, SQL, and Cloudflare Workers.

## Specialties & Technical Skills
- **Technological Skills:** HTML, CSS, SQL, SDLC, Python, Java (Core), ASP.NET Core, WordPress, React, Cloudflare Workers, MS-Office
- **Soft Skills:** Observation, Decision Making, Communication, Multi-tasking, Time Management, Volunteering

## Experience & Education
- **Syncfusion** — Website Developer (Jan 2025 – Present): Managing two ASP.NET Core user-account web projects and handling front-end and back-end development for WordPress environments.
- **OctaNet SW Services** — Web Developer Intern (Oct 2023 – Nov 2023)
- **University College of Engineering, Anna University** — B.E. Computer Science & Engineering (2020 – 2024, CGPA 8.099)

## Featured Projects
1. **Online Library Management System:** Simplifies book inventory, cataloging, and lending workflows in a library.
2. **Course Explorer System:** Guides higher-studies course selection for students who have completed class 12.
3. **Diabetic Retinal Disease Prediction:** Predicts whether a sample retina image is affected by Diabetic Retinopathy.

## Web Development Services & Pricing
- **Starter Website:** $250 USD
- **Full-Stack Web Application:** $600 USD
- **Hourly Consulting:** $40 USD / hour
- Full details: [pricing.md](${ORIGIN}/pricing.md)

## Developer & Agent Endpoints
- REST API Docs: [api.md](${ORIGIN}/api.md) | [openapi.json](${ORIGIN}/openapi.json)
- MCP Servers: \`${ORIGIN}/mcp\` (Portfolio) and \`${ORIGIN}/docs/mcp\` (Docs)
- Agent Auth: [auth.md](${ORIGIN}/auth.md)

## Contact
- Email: bharathkumarars@gmail.com
- Phone: +91 9488534631
- LinkedIn: https://www.linkedin.com/in/bharath-kumar-ar-s-848a44214/
- GitHub: https://github.com/bharath410bk
`;

export const PRICING_MD = `# Web Development Services & Pricing — Bharath Kumar AR S

Transparent project and hourly rates for websites, ASP.NET Core backends, WordPress platforms, React interfaces, and Cloudflare Workers deployments.

## Packages
### Starter Portfolio or Business Website — $250 USD (one-time)
- Responsive design, semantic SEO metadata, contact integration, and Cloudflare Workers hosting setup.

### Full-Stack Web Application — $600 USD (one-time)
- Custom ASP.NET Core or React application with REST APIs, SQL database integration, and CI/CD deployment.

### Hourly Web Development & Consulting — $40 USD / hour
- On-demand engineering support for WordPress, ASP.NET Core, React, and Cloudflare Workers.

## Booking & Contact
- Email: bharathkumarars@gmail.com
- Phone: +91 9488534631
- Machine-readable endpoint: \`GET ${ORIGIN}/api/v1/pricing\`
`;

export const API_MD = `# Bharath Kumar AR S Portfolio API Documentation

Base URL: \`${ORIGIN}\`

## Authentication
Public read endpoints (\`/api/health\`, \`/api/v1/profile\`, \`/api/v1/projects\`, \`/api/v1/pricing\`) require no credentials. Protected endpoints return \`401 Unauthorized\` with a \`WWW-Authenticate: Bearer resource_metadata="${ORIGIN}/.well-known/oauth-protected-resource"\` header. See [auth.md](${ORIGIN}/auth.md).

## Endpoints
- \`GET /api/health\` — Service health check.
- \`GET /api/v1/profile\` — Developer profile, skills, and links.
- \`GET /api/v1/projects?q=<keyword>\` — Featured software projects.
- \`GET /api/v1/pricing\` — Web development service pricing in USD.
- \`GET /openapi.json\` — OpenAPI 3.1.0 specification.

## Example Request
\`\`\`bash
curl -s ${ORIGIN}/api/v1/projects?q=library
\`\`\`
`;

export const DOCS_MD = `# Developer & Agent Documentation — Bharath Kumar AR S

Welcome to the documentation for \`portfolio.sathyamusicalstudio.in\`.

## Capabilities
- **Static & Edge Hosting:** Built with React + Vite and served via Cloudflare Workers with Static Assets.
- **REST API & OpenAPI:** Query profile, projects, and pricing programmatically via \`/api/v1/*\` and \`/openapi.json\`.
- **MCP Servers:** Connect any Streamable HTTP MCP client to \`${ORIGIN}/mcp\` (portfolio actions) or \`${ORIGIN}/docs/mcp\` (documentation).
- **WebMCP:** Browser agents can invoke \`get_portfolio_profile\`, \`list_projects\`, \`get_service_pricing\`, and \`navigate_to_section\` via \`document.modelContext.registerTool()\`.
`;

export const MCP_MD = `# Portfolio MCP Server — Bharath Kumar AR S

Endpoint (Streamable HTTP JSON-RPC 2.0): \`POST ${ORIGIN}/mcp\`
Documentation MCP Server: \`POST ${ORIGIN}/docs/mcp\`

## Available Tools on \`/mcp\`
- \`get_portfolio_profile\`: Retrieve developer bio, skills, and contact links.
- \`list_projects\`: List or filter featured software projects.
- \`get_service_pricing\`: Retrieve service packages and pricing in USD.
`;

export const AUTH_MD = `# Agent Authentication Guide (portfolio.sathyamusicalstudio.in)

Structured per the [WorkOS auth.md specification](https://github.com/workos/auth.md) for \`agent_auth\`.

## 1. Discover
Fetch RFC 9728 protected-resource metadata from \`${ORIGIN}/.well-known/oauth-protected-resource\` or follow the \`WWW-Authenticate: Bearer resource_metadata="${ORIGIN}/.well-known/oauth-protected-resource"\` header returned on \`401\` responses from \`/api/v1/protected\`. Follow \`authorization_servers\` to \`${ORIGIN}/.well-known/oauth-authorization-server\` (\`oauth-protected-resource\` and \`oauth-authorization-server\`).

## 2. Pick a method
Inspect \`agent_auth.identity_types_supported\` in \`${ORIGIN}/.well-known/oauth-authorization-server\`. This server supports \`anonymous\` (alongside standard spec types \`identity_assertion\` with \`id-jag\` and \`service_auth\` documented for compatibility).

## 3. Register
No pre-registration is required for \`anonymous\` agent access or public read endpoints (\`/api/v1/profile\`, \`/api/v1/projects\`, \`/api/v1/pricing\`).

## 4. Claim
Request an anonymous agent identity from \`agent_auth.identity_endpoint\` (\`POST ${ORIGIN}/api/auth/identity\`).

## 5. Exchange
When using \`identity_assertion\` (\`urn:ietf:params:oauth:token-type:id-jag\`) or \`service_auth\` flows, exchange the assertion at \`token_endpoint\` (\`${ORIGIN}/api/auth/token\`).

## 6. Use the access_token
Send \`Authorization: Bearer <access_token>\` on protected API requests. Public portfolio endpoints also accept unauthenticated \`GET\` requests.

## 7. Errors
Missing or invalid credentials return \`401 Unauthorized\` with \`WWW-Authenticate: Bearer resource_metadata="${ORIGIN}/.well-known/oauth-protected-resource"\` and a JSON body \`{"error": "unauthorized", "message": "...", "hint": "..."}\`.

## 8. Revocation
Anonymous tokens are short-lived and read-only (\`portfolio:read\`). Discard the token client-side to end the session.
`;

export const PORTFOLIO_SKILL_MD = `---
name: bharath-developer-portfolio
description: Query Bharath Kumar AR S developer profile, featured projects, and web development pricing via REST API or MCP.
---

# Bharath Kumar AR S — Developer Portfolio Skill

## When to Use
Use this skill when a user asks about Bharath Kumar AR S's technical skills, Syncfusion experience, projects, contact info, or freelance web development pricing.

## Endpoints
- Profile: \`GET ${ORIGIN}/api/v1/profile\`
- Projects: \`GET ${ORIGIN}/api/v1/projects\`
- Pricing: \`GET ${ORIGIN}/api/v1/pricing\`
- MCP: \`POST ${ORIGIN}/mcp\`
`;

export function renderPageHtml({ title, description, canonicalPath, mdPath, bodyHtml }) {
  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="robots" content="index, follow, noai, noimageai" />
    <meta name="description" content="${description}" />
    <link rel="canonical" href="${ORIGIN}${canonicalPath}" />
    <link rel="alternate" type="text/markdown" href="${ORIGIN}${mdPath}" />
    <title>${title}</title>
    <style>
      body { font-family: system-ui, -apple-system, sans-serif; background: #0b0f19; color: #e2e8f0; margin: 0; padding: 2rem; line-height: 1.6; }
      main { max-width: 900px; margin: 0 auto; }
      a { color: #38bdf8; }
      code, pre { background: #111827; padding: 0.2rem 0.4rem; border-radius: 6px; }
      pre { padding: 1rem; overflow-x: auto; border: 1px solid #1f2937; }
    </style>
  </head>
  <body>
    <main>
      <nav aria-label="Breadcrumb"><a href="/">Portfolio Home</a> | <a href="/api">API</a> | <a href="/docs">Docs</a> | <a href="/mcp">MCP</a> | <a href="/pricing">Pricing</a></nav>
      ${bodyHtml}
    </main>
  </body>
</html>`;
}

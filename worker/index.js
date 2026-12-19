const ORIGIN = 'https://portfolio.sathyamusicalstudio.in';

const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  'X-Robots-Tag': 'index, follow, noai, noimageai',
};

const PRICING_HTML = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="robots" content="index, follow, noai, noimageai" />
    <meta name="description" content="Transparent web development, ASP.NET Core, WordPress, React, and Cloudflare Workers pricing from Bharath Kumar AR S." />
    <link rel="canonical" href="${ORIGIN}/pricing" />
    <title>Pricing &amp; Services | Bharath Kumar AR S</title>
    <script type="application/ld+json">
      {
        "@context": "https://schema.org",
        "@type": "Service",
        "name": "Web Development & Software Consulting",
        "serviceType": "Web Development",
        "provider": {
          "@type": "Person",
          "name": "Bharath Kumar AR S",
          "url": "${ORIGIN}"
        },
        "offers": [
          {
            "@type": "Offer",
            "name": "Starter Portfolio or Business Website",
            "description": "Responsive portfolio or WordPress website with SEO metadata and Cloudflare Workers hosting setup.",
            "price": "250",
            "priceCurrency": "USD",
            "availability": "https://schema.org/InStock",
            "url": "${ORIGIN}/pricing"
          },
          {
            "@type": "Offer",
            "name": "Full-Stack Web Application",
            "description": "Custom ASP.NET Core or React web application with Cloudflare Workers API, SQL database integration, and deployment.",
            "price": "600",
            "priceCurrency": "USD",
            "availability": "https://schema.org/InStock",
            "url": "${ORIGIN}/pricing"
          },
          {
            "@type": "Offer",
            "name": "Hourly Web Development & Consulting",
            "description": "On-demand engineering support for WordPress, ASP.NET Core, React, and Cloudflare Workers.",
            "price": "40",
            "priceCurrency": "USD",
            "availability": "https://schema.org/InStock",
            "url": "${ORIGIN}/pricing"
          }
        ]
      }
    </script>
    <style>
      body { font-family: system-ui, -apple-system, sans-serif; background: #0b0f19; color: #e2e8f0; margin: 0; padding: 2rem; line-height: 1.6; }
      main { max-width: 900px; margin: 0 auto; }
      a { color: #38bdf8; }
      .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 1.5rem; margin: 2rem 0; }
      .card { background: #111827; border: 1px solid #1f2937; border-radius: 12px; padding: 1.5rem; }
      .price { font-size: 1.75rem; font-weight: 700; color: #38bdf8; margin: 0.5rem 0; }
    </style>
  </head>
  <body>
    <main>
      <nav aria-label="Breadcrumb"><a href="/">Back to Portfolio</a></nav>
      <h1>Web Development Services &amp; Pricing</h1>
      <p>Transparent project and hourly rates by Bharath Kumar AR S for websites, ASP.NET Core backends, WordPress platforms, React interfaces, and Cloudflare Workers deployments.</p>
      <div class="grid">
        <section class="card">
          <h2>Starter Website</h2>
          <p class="price">$250 USD</p>
          <p>Responsive portfolio or WordPress site, semantic SEO metadata, contact integration, and Cloudflare Workers deployment.</p>
        </section>
        <section class="card">
          <h2>Full-Stack Web Application</h2>
          <p class="price">$600 USD</p>
          <p>End-to-end React or ASP.NET Core application with REST APIs, SQL database schema, authentication, and production CI/CD.</p>
        </section>
        <section class="card">
          <h2>Hourly Consulting</h2>
          <p class="price">$40 USD / hr</p>
          <p>Targeted debugging, WordPress maintenance, performance optimization, and Cloudflare Workers migration support.</p>
        </section>
      </div>
      <section>
        <h2>How to Book</h2>
        <p>Email <a href="mailto:bharathkumarars@gmail.com">bharathkumarars@gmail.com</a> or call +91 9488534631 with your project scope and timeline.</p>
      </section>
    </main>
  </body>
</html>`;

const AUTH_MD = `# Agent Authentication & Access (portfolio.sathyamusicalstudio.in)

This site is a public developer portfolio and service catalog for **Bharath Kumar AR S**.

## Access Model
- **Public Read Access:** All portfolio pages (\`/\`, \`/pricing\`, \`/robots.txt\`, \`/api/health\`) are publicly readable without authentication.
- **Anonymous Agent Identity:** Agents that require an identity handshake can request an anonymous session token from \`${ORIGIN}/api/auth/identity\`.

## Discovery Endpoints
- Protected Resource Metadata (RFC 9728): \`${ORIGIN}/.well-known/oauth-protected-resource\`
- Authorization Server Metadata (RFC 8414): \`${ORIGIN}/.well-known/oauth-authorization-server\`
`;

/**
 * Clone a Response with standard security headers and appropriate Cache-Control.
 */
function withResponseHeaders(response, pathname) {
  const headers = new Headers(response.headers);

  for (const [key, value] of Object.entries(SECURITY_HEADERS)) {
    headers.set(key, value);
  }

  const contentType = headers.get('Content-Type') || '';
  if (pathname.startsWith('/assets/')) {
    headers.set('Cache-Control', 'public, max-age=31536000, immutable');
  } else if (contentType.includes('text/html')) {
    headers.set('Cache-Control', 'no-cache');
  }

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

function jsonResponse(data, status = 200) {
  return Response.json(data, {
    status,
    headers: {
      ...SECURITY_HEADERS,
      'Cache-Control': 'no-store',
    },
  });
}

/**
 * Determine whether a request expects an HTML page (for SPA fallback).
 */
function isHtmlNavigation(request, pathname) {
  const accept = request.headers.get('Accept') || '';
  const hasExtension = /\.[a-zA-Z0-9]+$/.test(pathname);
  return !hasExtension && accept.includes('text/html');
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const { pathname } = url;

    if (pathname === '/api/health') {
      if (request.method !== 'GET' && request.method !== 'HEAD') {
        return new Response('Method Not Allowed', { status: 405 });
      }
      return jsonResponse({
        ok: true,
        service: 'developer-portfolio',
        timestamp: new Date().toISOString(),
      });
    }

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

    if (pathname === '/auth.md') {
      return new Response(AUTH_MD, {
        headers: {
          'Content-Type': 'text/markdown; charset=utf-8',
          'Cache-Control': 'no-cache',
          ...SECURITY_HEADERS,
        },
      });
    }

    if (pathname === '/api/auth/identity') {
      return jsonResponse({
        identity_type: 'anonymous',
        scope: 'portfolio:read',
        resource: ORIGIN,
        issued_at: new Date().toISOString(),
      });
    }

    if (pathname === '/pricing' || pathname === '/pricing/') {
      return new Response(PRICING_HTML, {
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'no-cache',
          ...SECURITY_HEADERS,
        },
      });
    }

    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return new Response('Method Not Allowed', {
        status: 405,
        headers: { Allow: 'GET, HEAD', ...SECURITY_HEADERS },
      });
    }

    if (!env.ASSETS) {
      return new Response('ASSETS binding is not configured.', { status: 500 });
    }

    let assetResponse = await env.ASSETS.fetch(request);

    if (assetResponse.status === 404 && isHtmlNavigation(request, pathname)) {
      const indexUrl = new URL('/index.html', url.origin);
      assetResponse = await env.ASSETS.fetch(new Request(indexUrl, request));
    }

    return withResponseHeaders(assetResponse, pathname);
  },
};

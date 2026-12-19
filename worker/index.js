const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  'X-Robots-Tag': 'noindex, nofollow, noai, noimageai',
};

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
      return Response.json(
        {
          ok: true,
          service: 'developer-portfolio',
          timestamp: new Date().toISOString(),
        },
        {
          headers: {
            ...SECURITY_HEADERS,
            'Cache-Control': 'no-store',
          },
        }
      );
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

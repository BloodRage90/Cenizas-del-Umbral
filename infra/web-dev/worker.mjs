const encoder = new TextEncoder();

function privateResponse(response) {
  const headers = new Headers(response.headers);
  headers.set('Cache-Control', 'private, no-store');
  headers.set('X-Robots-Tag', 'noindex, nofollow, noarchive');
  headers.set('X-Content-Type-Options', 'nosniff');
  headers.set('X-Frame-Options', 'SAMEORIGIN');
  headers.set('Referrer-Policy', 'no-referrer');
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.protocol === 'http:' && url.hostname.endsWith('.workers.dev')) {
      url.protocol = 'https:';
      return privateResponse(Response.redirect(url, 308));
    }

    const { WEB_DEV_USER, WEB_DEV_PASSWORD } = env;
    if (
      !/^[!-~]+$/.test(WEB_DEV_USER ?? '') ||
      WEB_DEV_USER.includes(':') ||
      !/^[!-~]{24,}$/.test(WEB_DEV_PASSWORD ?? '')
    ) {
      return privateResponse(new Response(null, { status: 503 }));
    }

    const authorization = /^Basic ([A-Za-z0-9+/]+={0,2})$/i.exec(
      request.headers.get('Authorization') ?? '',
    );
    let supplied = '';
    if (authorization) {
      try {
        supplied = atob(authorization[1]);
      } catch {
        // Invalid Base64 follows the same challenge as incorrect credentials.
      }
    }

    if (supplied) {
      const [actual, expected] = await Promise.all([
        crypto.subtle.digest('SHA-256', encoder.encode(supplied)),
        crypto.subtle.digest('SHA-256', encoder.encode(`${WEB_DEV_USER}:${WEB_DEV_PASSWORD}`)),
      ]);
      if (crypto.subtle.timingSafeEqual(actual, expected)) {
        const headers = new Headers(request.headers);
        headers.delete('Authorization');
        return privateResponse(await env.ASSETS.fetch(new Request(request, { headers })));
      }
    }

    return privateResponse(
      new Response(null, {
        status: 401,
        headers: { 'WWW-Authenticate': 'Basic realm="Cenizas Web DEV", charset="UTF-8"' },
      }),
    );
  },
};

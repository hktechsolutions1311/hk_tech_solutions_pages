const requestLimit = 24 * 1024;

async function readForm(request) {
  const type = request.headers.get('content-type') || '';
  if (!/^(multipart\/form-data|application\/x-www-form-urlencoded)(?:;|$)/i.test(type)) {
    throw new Error('Unsupported form encoding');
  }
  const reader = request.body?.getReader();
  if (!reader) throw new Error('Missing request body');
  const chunks = [];
  let length = 0;
  while (true) {
    const chunk = await reader.read();
    if (chunk.done) break;
    length += chunk.value.byteLength;
    if (length > requestLimit) {
      await reader.cancel();
      throw new Error('Request is too large');
    }
    chunks.push(chunk.value);
  }
  return new Response(new Blob(chunks), { headers: { 'Content-Type': type } }).formData();
}

function reply(request, status, notice, reference = '') {
  const headers = { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' };
  if (request.headers.get('Accept')?.includes('application/json')) {
    return Response.json(reference ? { ok: true, reference } : { ok: false, error: notice }, { status, headers });
  }
  const title = reference ? 'Enquiry received' : 'Enquiry could not be sent';
  headers['Content-Type'] = 'text/html; charset=utf-8';
  return new Response(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${title} | HK Tech Solutions</title><link rel="stylesheet" href="/assets/fonts.css"><link rel="stylesheet" href="/assets/site.css"></head><body><main class="wrap section"><p class="eyebrow">HK Tech Solutions</p><h1>${title}</h1><p>${notice}${reference ? ' Your reference is ' + reference + '.' : ''}</p><a class="button" href="/contact/#enquiry">Return to contact</a></main></body></html>`, { status, headers });
}

async function receive(request, database, acceptedServices) {
  if (request.method !== 'POST') return new Response(null, { status: 405, headers: { Allow: 'POST' } });
  const origin = request.headers.get('Origin');
  if (request.headers.get('Sec-Fetch-Site') === 'cross-site' || (origin && origin !== new URL(request.url).origin)) {
    return reply(request, 403, 'Please submit your enquiry from the contact page.');
  }
  let submitted;
  try {
    submitted = await readForm(request);
  } catch {
    return reply(request, 400, 'The enquiry could not be read. Check your details and try again.');
  }
  const read = (key) => {
    const value = submitted.get(key);
    return typeof value === 'string' ? value.trim() : '';
  };
  if (read('_gotcha')) return reply(request, 400, 'The form could not be processed. Please reload the contact page.');
  const name = read('name');
  const email = read('email').toLowerCase();
  const phone = read('phone');
  const company = read('company');
  const website = read('website');
  const service = read('service');
  const message = read('message');
  if (!name || name.length > 100 || !message || message.length > 3000 || !acceptedServices.includes(service)) {
    return reply(request, 422, 'Enter your name, choose a service, and provide a message of up to 3,000 characters.');
  }
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return reply(request, 422, 'Enter a valid email address.');
  }
  if (phone.length > 40 || company.length > 140 || website.length > 500) {
    return reply(request, 422, 'Check the length of your phone number, company name, or website URL.');
  }
  if (website) {
    let parsed;
    try { parsed = new URL(website); } catch {}
    if (!parsed || !['http:', 'https:'].includes(parsed.protocol) || parsed.username || parsed.password) {
      return reply(request, 422, 'Enter a valid website URL beginning with https:// or http://.');
    }
  }
  const id = crypto.randomUUID();
  try {
    const result = await database.prepare(
      `INSERT INTO enquiries (id, name, email, phone, company, website, service, message)
       SELECT ?, ?, ?, ?, ?, ?, ?, ?
       WHERE (SELECT count(*) FROM enquiries
              WHERE email = ? AND created_at >= strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-10 minutes')) < 5`
    ).bind(id, name, email, phone, company, website, service, message, email).run();
    if (!result.success) throw new Error('Database rejected the insert');
    if (result.meta.changes === 0) return reply(request, 429, 'Too many recent enquiries for this email address. Please try again in a few minutes.');
  } catch {
    return reply(request, 503, 'We could not save your enquiry. Please try again later.');
  }
  return reply(request, 201, 'Thank you for contacting HK Tech Solutions.', id);
}

export function createHandler(assets, acceptedServices, legacyRoutes = {}) {
  return {
    async fetch(request, env) {
      const url = new URL(request.url);
      if (url.pathname === '/api/enquiries') return receive(request, env.DB, acceptedServices);
      if (request.method !== 'GET' && request.method !== 'HEAD') {
        return new Response(null, { status: 405, headers: { Allow: 'GET, HEAD' } });
      }
      const legacyPath = url.pathname.slice(1).replace(/(?:\/index\.html|\/)$/, '');
      if (Object.hasOwn(legacyRoutes, legacyPath)) {
        url.pathname = '/';
        url.hash = legacyRoutes[legacyPath];
        return Response.redirect(url, 301);
      }
      if (!url.pathname.endsWith('/') && Object.hasOwn(assets, url.pathname + '/index.html')) {
        url.pathname += '/';
        return Response.redirect(url, 308);
      }
      const path = url.pathname.endsWith('/') ? url.pathname + 'index.html' : url.pathname;
      const found = Object.hasOwn(assets, path);
      const [type, data] = assets[found ? path : '/404.html'];
      return new Response(request.method === 'HEAD' ? null : Uint8Array.from(atob(data), (byte) => byte.charCodeAt(0)), {
        status: found && path !== '/404.html' ? 200 : 404,
        headers: {
          'Content-Type': type,
          'Cache-Control': type.startsWith('text/html') ? 'no-cache' : 'public, max-age=3600',
          'X-Content-Type-Options': 'nosniff',
          'Referrer-Policy': 'strict-origin-when-cross-origin',
          'X-Robots-Tag': 'noindex'
        }
      });
    }
  };
}

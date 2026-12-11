import assert from 'node:assert/strict';
import { access, mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { build } from './build.mjs';
import { createHandler } from '../worker/handler.mjs';
import { renderPage, pages } from '../content/pages.mjs';
import { services, acceptedEnquiryServices } from '../content/catalog.mjs';
import { legacyRoutes } from '../content/routes.mjs';

const output = await mkdtemp(join(tmpdir(), 'hk-pages-'));
const origin = 'https://example.github.io';
const siteUrl = origin + '/hk-tech-solutions/';
const basePath = new URL(siteUrl).pathname;

try {
  await build({ output, publicUrl: siteUrl });
  const titles = new Set();
  const descriptions = new Set();
  let links = 0;

  for (const slug of Object.keys(pages)) {
    const path = slug === '404' ? '404.html' : (slug ? slug + '/' : '') + 'index.html';
    const pageUrl = new URL(slug === '404' ? 'missing/deep/path' : slug ? slug + '/' : '', siteUrl);
    const html = await readFile(join(output, path), 'utf8');
    assert.equal((html.match(/<h1>/g) || []).length, 1, slug);
    const title = html.match(/<title>(.*?)<\/title>/)[1];
    const description = html.match(/<meta name="description" content="([^"]+)"/)[1];
    assert(!titles.has(title));
    assert(!descriptions.has(description));
    titles.add(title);
    descriptions.add(description);
    for (const field of ['og:title', 'og:description', 'og:image', 'twitter:card', 'twitter:image']) {
      assert(html.includes(field), 'Missing ' + field);
    }
    if (slug !== '404') {
      assert(html.includes('rel="canonical" href="' + pageUrl.href + '"'));
      JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1]);
    }
    for (const image of html.matchAll(/<img\b[^>]+>/g)) {
      assert(/\balt="[^"]+"/.test(image[0]), 'Missing image alternative text');
    }
    const references = [
      ...Array.from(html.matchAll(/\s(?:href|src)="([^"]+)"/g), ([, reference]) => reference),
      ...Array.from(html.matchAll(/\ssrcset="([^"]+)"/g), ([, srcset]) =>
        srcset.split(',').map((item) => item.trim().split(/\s+/)[0])).flat()
    ];
    for (const reference of references) {
      const target = new URL(reference.replaceAll('&amp;', '&'), pageUrl);
      assert.equal(target.origin, origin, target.href);
      assert(target.pathname.startsWith(basePath), 'Link escapes the project URL: ' + target.href);
      const relative = target.pathname.slice(basePath.length);
      const testFile = reference.startsWith('#') ? path : relative.endsWith('/') || !relative ? relative + 'index.html' : relative;
      await access(join(output, testFile));
      if (target.hash) {
        const targetHtml = await readFile(join(output, testFile), 'utf8');
        assert(targetHtml.includes('id="' + target.hash.slice(1) + '"'), 'Broken fragment: ' + target.href);
      }
      links++;
    }
  }
  const sitemap = await readFile(join(output, 'sitemap.xml'), 'utf8');
  assert(sitemap.includes('<loc>' + siteUrl + '</loc>'));
  assert(!sitemap.includes('404.html'));
  const contact = await readFile(join(output, 'contact/index.html'), 'utf8');
  assert(!contact.includes('action="') && contact.includes('disabled>Send enquiry'));
  assert(!sitemap.includes('/contact/'));
  const configured = renderPage('contact', { sites: false, publicUrl: siteUrl, basePath, formEndpoint: 'https://formspree.io/f/example' });
  assert(configured.includes('action="https://formspree.io/f/example"'));
  const homepage = await readFile(join(output, 'index.html'), 'utf8');
  for (const { id } of services) assert(homepage.includes('id="' + id + '"'));
  assert.equal((contact.match(/<option /g) || []).length, 5);
  assert(!/name="(?:phone|company)"/.test(contact));
  for (const [slug, fragment] of Object.entries(legacyRoutes)) {
    const redirect = await readFile(join(output, slug, 'index.html'), 'utf8');
    assert(redirect.includes('content="0; url=../#' + fragment + '"'));
    assert(homepage.includes('id="' + fragment + '"'));
    assert(!sitemap.includes(siteUrl + slug + '/'));
  }
  console.log(`GitHub project path: ${titles.size} page templates, ${links} valid references, and ${Object.keys(legacyRoutes).length} legacy redirects.`);
} finally {
  await rm(output, { recursive: true, force: true });
}

const database = new DatabaseSync(':memory:');
database.exec(await readFile(new URL('../drizzle/0000_enquiries.sql', import.meta.url), 'utf8'));
const DB = {
  prepare: (sql) => ({
    bind: (...values) => ({
      run: async () => ({ success: true, meta: database.prepare(sql).run(...values) })
    })
  })
};
const worker = createHandler({ '/404.html': ['text/html', btoa('Page not found')] }, acceptedEnquiryServices, legacyRoutes);
for (const [slug, fragment] of Object.entries(legacyRoutes)) {
  for (const ending of ['', '/', '/index.html']) {
    const response = await worker.fetch(new Request('https://examplesite.test/' + slug + ending + '?ref=test'), { DB });
    assert.equal(response.status, 301);
    assert.equal(response.headers.get('Location'), 'https://examplesite.test/?ref=test#' + fragment);
  }
}
const fields = {
  name: 'Local test', email: 'qa@example.com', service: 'Free SEO audit', message: 'Local persistence check',
  phone: '123456', company: 'Test Business', website: 'https://example.com'
};
const request = (data = fields, content = 'application/json', origin = 'https://examplesite.test') => worker.fetch(
  new Request('https://examplesite.test/api/enquiries', {
    method: 'POST', headers: { Accept: content, Origin: origin }, body: new URLSearchParams(data)
  }), { DB }
);
assert.equal((await request({ ...fields, email: 'invalid' })).status, 422);
assert.equal((await request({ ...fields, _gotcha: 'filled' })).status, 400);
assert.equal((await request({ ...fields, message: 'x'.repeat(26000) })).status, 400);
assert.equal((await request(fields, 'application/json', 'https://other.example')).status, 403);
const first = await request();
assert.equal(first.status, 201);
const { reference } = await first.json();
const saved = database.prepare('SELECT * FROM enquiries WHERE id = ?').get(reference);
for (const [key, value] of Object.entries(fields)) assert.equal(saved[key], value);
const nativeSubmit = await request(fields, 'text/html');
assert.equal(nativeSubmit.status, 201);
assert.match(await nativeSubmit.text(), /Enquiry received/);
for (let index = 0; index < 3; index++) assert.equal((await request()).status, 201);
assert.equal((await request()).status, 429);
const currentForm = await request({
  name: 'Current form', email: 'current@example.com', service: 'Search engine optimization',
  message: 'Test the shorter form'
});
assert.equal(currentForm.status, 201);
const currentReceipt = await currentForm.json();
const currentRow = database.prepare('SELECT * FROM enquiries WHERE id = ?').get(currentReceipt.reference);
assert.equal(currentRow.phone, '');
assert.equal(currentRow.company, '');
assert.equal((await worker.fetch(new Request('https://examplesite.test/missing'), { DB })).status, 404);
database.close();
console.log('Enquiries: durable insert, native HTML submission, validation, and rate limiting passed.');

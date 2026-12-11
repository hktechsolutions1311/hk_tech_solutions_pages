import { createHash } from 'node:crypto';
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { escapeHtml, pages, renderPage, renderRedirect } from '../content/pages.mjs';
import { legacyRoutes } from '../content/routes.mjs';

export const project = new URL('../', import.meta.url);
export const settings = JSON.parse(await readFile(new URL('site.config.json', project), 'utf8'));

function validatedPublicUrl(value) {
  if (!value) return '';
  const url = new URL(value);
  if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash) {
    throw new Error('The public URL must be an HTTPS URL with no credentials, query, or fragment.');
  }
  return url.href.replace(/\/?$/, '/');
}

function validateConfig(config) {
  if (config.formEndpoint && !/^https:\/\/formspree\.io\/f\/[a-z\d]+\/?$/i.test(config.formEndpoint)) {
    throw new Error('Use a valid Formspree URL in formEndpoint.');
  }
  if (config.whatsapp && !/^[1-9]\d{6,14}$/.test(config.whatsapp)) {
    throw new Error('Enter the WhatsApp number as international digits with no plus sign or spaces.');
  }
  if (config.email && !/^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z\d.-]+\.[a-z]{2,}$/i.test(config.email)) {
    throw new Error('Enter a business email address.');
  }
  if (config.googleAnalyticsId && !/^G-[A-Z\d]{4,20}$/.test(config.googleAnalyticsId)) {
    throw new Error('Use a GA4 measurement ID beginning with G-.');
  }
  for (const [key, host] of [['linkedin', 'linkedin.com'], ['instagram', 'instagram.com']]) {
    if (!config[key]) continue;
    const url = new URL(config[key]);
    if (url.protocol !== 'https:' || ![host, 'www.' + host].includes(url.hostname) || url.username || url.password || url.pathname === '/') {
      throw new Error('Use an HTTPS profile URL for ' + key + '.');
    }
  }
}

export async function build({ sites = false, output, publicUrl } = {}) {
  const config = {
    ...settings,
    formEndpoint: process.env.CONTACT_FORM_URL || settings.formEndpoint,
    sites,
    publicUrl: validatedPublicUrl(publicUrl ?? (settings.publicUrl || process.env.SITE_URL || ''))
  };
  config.basePath = config.publicUrl ? new URL(config.publicUrl).pathname : '/';
  validateConfig(config);
  await rm(output, { recursive: true, force: true });
  await mkdir(output, { recursive: true });
  await cp(new URL('assets', project), join(output, 'assets'), { recursive: true });
  const [styles, script] = await Promise.all([
    readFile(join(output, 'assets', 'site.css')),
    readFile(join(output, 'assets', 'site.js'))
  ]);
  config.assetVersion = createHash('sha256').update(styles).update(script).digest('hex').slice(0, 12);
  for (const slug of Object.keys(pages)) {
    const directory = slug && slug !== '404' ? join(output, slug) : output;
    await mkdir(directory, { recursive: true });
    await writeFile(join(directory, slug === '404' ? '404.html' : 'index.html'), renderPage(slug, config));
  }
  if (!sites) {
    for (const slug of Object.keys(legacyRoutes)) {
      const directory = join(output, slug);
      await mkdir(directory, { recursive: true });
      await writeFile(join(directory, 'index.html'), renderRedirect(slug, config.publicUrl));
    }
  }

  const sitemap = Object.keys(pages).filter((slug) => slug !== '404' && (slug !== 'contact' || config.formEndpoint));
  if (sites) {
    await writeFile(join(output, 'robots.txt'), 'User-agent: *\nDisallow: /\n');
  } else {
    if (config.publicUrl) {
      const urls = sitemap.map((slug) => `  <url><loc>${escapeHtml(config.publicUrl + (slug ? slug + '/' : ''))}</loc></url>`).join('\n');
      await writeFile(join(output, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`);
    }
    const sitemapRule = config.publicUrl ? 'Sitemap: ' + config.publicUrl + 'sitemap.xml\n' : '';
    await writeFile(join(output, 'robots.txt'), 'User-agent: *\nAllow: /\n' + sitemapRule);
    await writeFile(join(output, '.nojekyll'), '');
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const output = fileURLToPath(new URL('docs/', project));
  const domainFile = join(output, 'CNAME');
  const domain = await readFile(domainFile).catch((error) => {
    if (error.code === 'ENOENT') return null;
    throw error;
  });
  await build({ output });
  if (domain !== null) await writeFile(domainFile, domain);
  console.log('Static GitHub Pages files are ready in docs/.');
}

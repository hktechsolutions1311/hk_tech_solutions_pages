import { services, enquiryChoices } from './catalog.mjs';
import { legacyRoutes } from './routes.mjs';
import { icon } from './icons.mjs';

export const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (character) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[character]);

export const pages = {
  '': ['SEO, Websites & Research', 'HK Tech Solutions helps small and growing businesses get found in search with SEO, website design and optimization, and keyword and competitor research.', home],
  contact: ['Contact & Free SEO Audit', 'Request a free initial SEO audit or talk with HK Tech Solutions about SEO, your website, or search research.', contact],
  privacy: ['Privacy & Enquiries', 'Read how HK Tech Solutions handles website enquiries and optional analytics preferences.', privacy],
  '404': ['Page Not Found', 'Find your way back to HK Tech Solutions or explore our SEO and website services.', notFound]
};

const route = (base, slug = '') => base + (slug ? slug + '/' : '');
const enquiry = (base) => route(base, 'contact') + '?interest=audit#enquiry';
const button = (label, href, kind = '') => `<a class="button${kind ? ' button-' + kind : ''}" href="${escapeHtml(href)}">${escapeHtml(label)}</a>`;
const pageHero = (label, title, intro, actions = '') => `<section class="page-hero section"><div class="wrap"><p class="eyebrow">${label}</p><h1>${title}</h1><p class="lead">${intro}</p>${actions ? `<div class="actions">${actions}</div>` : ''}</div></section>`;

function brand(base) {
  return `<a class="brand" href="${base}" aria-label="HK Tech Solutions home"><span class="brand-mark" aria-hidden="true">HK</span><span class="brand-name">HK Tech<small>Solutions</small></span></a>`;
}

function header(base, slug) {
  const homeSection = (id) => slug ? base + '#' + id : '#' + id;
  return `<a class="skip button" href="#main">Skip to content</a>
<header class="header"><div class="wrap header-inner">
  ${brand(base)}
  <button class="mobile-toggle" type="button" aria-controls="site-nav" aria-expanded="false">${icon('menu')} Menu</button>
  <nav id="site-nav" class="nav-links" aria-label="Main navigation">
    <div class="nav-items">
      <a href="${homeSection('services')}">Services</a>
      <a href="${homeSection('seo-approach')}">How we work</a>
      <a href="${route(base, 'contact')}"${slug === 'contact' ? ' aria-current="page"' : ''}>Contact</a>
    </div>
  </nav>
</div></header>`;
}

function footer(base, config) {
  return `<footer class="footer"><div class="wrap footer-inner">
  ${brand(base)}
  <nav class="actions" aria-label="Footer navigation">
    <a href="${route(base, 'contact')}">Contact</a>
    <a href="${route(base, 'privacy')}">Privacy</a>
    ${config.googleAnalyticsId ? '<button class="footer-settings" id="cookie-settings" type="button">Analytics settings</button>' : ''}
  </nav>
</div></footer>`;
}

function home(base) {
  return `<section class="hero"><div class="wrap hero-grid">
  <div>
    <h1><em>SEO and websites</em> that help customers find you.</h1>
    <p class="lead">HK Tech Solutions helps small and growing businesses get found in search and turn more visits into enquiries.</p>
    <div class="actions">${button('Get a free SEO audit', enquiry(base))} ${button('Explore services', '#services', 'outline')}</div>
  </div>
  <figure class="hero-art">
    <img src="${base}assets/search-growth-1080.webp" srcset="${base}assets/search-growth-640.webp 640w, ${base}assets/search-growth-1080.webp 1080w, ${base}assets/search-growth-1520.webp 1520w" sizes="(max-width: 700px) calc(100vw - 32px), (max-width: 1340px) 45vw, 630px" alt="A burgundy line traces its way up a series of sculpted sandstone steps." width="1080" height="720" fetchpriority="high">
  </figure>
</div></section>

<section class="section home-section section-white" id="services"><div class="wrap">
  <div class="section-head">
    <h2>What we do</h2>
    <p class="lead">For local businesses, service firms, and online stores.</p>
  </div>
  <div class="service-grid" data-reveal>${services.map(({ id, title, summary, icon: symbol }) => `<article id="${id}" class="service-card">
    <span class="icon-tile">${icon(symbol)}</span>
    <h3>${escapeHtml(title)}</h3>
    <p>${escapeHtml(summary)}</p>
  </article>`).join('')}</div>
</div></section>

<section class="section home-section section-muted" id="seo-approach"><div class="wrap split approach">
  <div>
    <p class="eyebrow">How we work</p>
    <h2>A clear plan from audit to reporting.</h2>
    <figure class="about-figure">
      <img src="${base}assets/seo-analysis-640.webp"
        srcset="${base}assets/seo-analysis-640.webp 640w, ${base}assets/seo-analysis-1080.webp 1080w"
        sizes="(max-width: 700px) calc(100vw - 2rem), (max-width: 1368px) 45vw, 620px"
        alt="A magnifying glass over a burgundy trend line beside a report with sage-green bars."
        width="640" height="427" loading="lazy" decoding="async">
    </figure>
  </div>
  <ul class="feature-list" data-reveal>
    <li>${icon('search')}<div><h3>Find the priorities</h3><p>We review your site, search data, and competitors to see what’s worth improving first.</p></div></li>
    <li>${icon('list')}<div><h3>Make the changes</h3><p>We agree a practical plan and work with your team to improve pages, content, or site performance.</p></div></li>
    <li>${icon('chart')}<div><h3>Show what changed</h3><p>We report what we did and track relevant search traffic and enquiries where data is available.</p></div></li>
  </ul>
</div></section>

<section class="cta-band"><div class="wrap section-control">
  <div><h2>Start with a free SEO audit.</h2><p>Share your website and what you’d like to improve. We’ll review your search visibility and suggest where to start.</p></div>
  ${button('Get a free SEO audit', enquiry(base), 'light')}
</div></section>`;
}

function channels(config) {
  const items = [
    ['message', 'WhatsApp', config.whatsapp ? 'https://wa.me/' + config.whatsapp : ''],
    ['mail', config.email, config.email ? 'mailto:' + config.email : ''],
    ['link', 'LinkedIn', config.linkedin],
    ['instagram', 'Instagram', config.instagram]
  ].filter(([, , href]) => href);
  if (!items.length) return '';
  return `<ul class="contact-options">${items.map(([symbol, label, href]) =>
    `<li>${icon(symbol)}<a href="${escapeHtml(href)}">${escapeHtml(label)}</a></li>`).join('')}</ul>`;
}

function contact(base, config) {
  const endpoint = config.sites ? '/api/enquiries' : config.formEndpoint;
  return `<section class="section contact-section"><div class="wrap form-layout">
  <div class="contact-aside" id="contact-options">
    <p class="eyebrow">Contact</p>
    <h1>What would you like to improve?</h1>
    <p class="lead">Tell us about your website or request a free initial SEO audit.</p>
    ${channels(config)}
  </div>
  <div class="form-panel" id="enquiry">
    <h2>Send an enquiry</h2>
    ${endpoint ? '' : '<p class="form-confirmation">Online enquiries are currently unavailable.</p>'}
    <div id="form-confirmation" class="form-confirmation" tabindex="-1" hidden></div>
    <form ${endpoint ? `id="contact-form" action="${escapeHtml(endpoint)}"` : 'id="contact-preview"'} method="post">
      <div class="fields">
        <div class="field"><label for="name">Name</label><input id="name" name="name" autocomplete="name" maxlength="100" required></div>
        <div class="field"><label for="email">Email</label><input type="email" id="email" name="email" autocomplete="email" maxlength="254" required></div>
        <div class="field"><label for="website">Website <span>(optional)</span></label><input type="url" id="website" name="website" autocomplete="url" maxlength="500" placeholder="https://yourcompany.com"></div>
        <div class="field"><label for="service">I’m interested in</label><select id="service" name="service">
          ${enquiryChoices.map(({ id, title, previousKeys }) => `<option data-keys="${id}${previousKeys ? ' ' + previousKeys : ''}">${escapeHtml(title)}</option>`).join('')}
        </select></div>
        <div class="field field-wide"><label for="message">How can we help?</label><textarea id="message" name="message" rows="4" maxlength="3000" required></textarea></div>
        <div class="trap" aria-hidden="true"><label for="trap">Leave blank</label><input type="text" id="trap" name="_gotcha" tabindex="-1" autocomplete="off"></div>
      </div>
      <div class="actions">
        <button class="button" type="submit"${endpoint ? '' : ' disabled'}>Send enquiry</button>
        <a class="form-privacy" href="${route(base, 'privacy')}">Privacy</a>
      </div>
      <p class="form-message" id="form-status" role="status" aria-live="polite"></p>
    </form>
  </div>
</div></section>`;
}

export function renderRedirect(slug, publicUrl) {
  const destination = '../#' + legacyRoutes[slug];
  return `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="refresh" content="0; url=${destination}">
${publicUrl ? `<link rel="canonical" href="${escapeHtml(publicUrl)}">` : ''}
<title>HK Tech Solutions</title>
</head><body><p><a href="${destination}">Continue to HK Tech Solutions</a></p></body></html>
`;
}

function privacy(base, config) {
  return `${pageHero('Privacy', 'Privacy &amp; enquiries', 'How information from this website is used.')}
<section class="section legal"><div class="wrap"><div class="narrow">
  <h2>Enquiry information</h2><p>The form collects the information you choose to provide so HK Tech Solutions can review your request and reply. Please avoid sharing credentials, payment details, or sensitive personal information.</p>
  <p>${config.sites ? 'Enquiries submitted here are stored in the agency’s private site database.' : config.formEndpoint ? 'Enquiries submitted here are processed by Formspree for delivery to HK Tech Solutions.' : 'Online enquiry delivery is awaiting configuration.'}</p>
  <h2>Analytics and preferences</h2><p>${config.googleAnalyticsId ? 'Optional Google Analytics loads after you give permission. You can change your selection using the Analytics settings button in the footer.' : 'Optional website analytics is currently disabled.'}</p>
  <h2>Questions about your information</h2><p>Use the <a href="${route(base, 'contact')}">contact page</a> to ask about an enquiry or request deletion of information you supplied.</p>
</div></div></section>`;
}

function notFound(base) {
  return pageHero('Page not found', 'This page has moved or is unavailable.', 'You can find our services and approach on the homepage.', button('Back to home', base));
}

function consent(config) {
  if (!config.googleAnalyticsId) return '';
  return `<section id="cookie-note" class="cookie-note" aria-labelledby="cookie-title" hidden>
    <h2 id="cookie-title">Optional analytics</h2><p>Allow Google Analytics to measure how visitors use the site.</p>
    <div class="actions"><button class="button" data-consent="yes" type="button">Allow analytics</button><button class="button button-outline" data-consent="no" type="button">Decline</button></div>
  </section>`;
}

export function renderPage(slug, config) {
  if (slug === '404' && !config.sites && !config.publicUrl) return portableNotFound();
  const assetVersion = config.assetVersion ? '?v=' + config.assetVersion : '';
  const [pageTitle, description, body] = pages[slug];
  const title = pageTitle + ' | HK Tech Solutions';
  const base = slug === '404' ? config.basePath : slug ? '../' : './';
  const canonical = config.publicUrl && slug !== '404' ? config.publicUrl + (slug ? slug + '/' : '') : '';
  const socialImage = (config.publicUrl || base) + 'assets/social-cover.jpg';
  const schema = {
    '@context': 'https://schema.org',
    '@type': slug === 'contact' ? 'ContactPage' : slug === '' ? 'WebSite' : 'WebPage',
    name: slug ? pageTitle : 'HK Tech Solutions',
    description,
    ...(canonical ? { url: canonical } : {})
  };
  if (slug === '') {
    schema.publisher = {
      '@type': 'Organization', name: 'HK Tech Solutions',
      ...(canonical ? { url: canonical, logo: { '@type': 'ImageObject', url: canonical + 'assets/mark.svg' } } : {}),
      ...(config.email ? { email: config.email } : {}),
      ...((config.linkedin || config.instagram) ? { sameAs: [config.linkedin, config.instagram].filter(Boolean) } : {})
    };
    schema.about = services.map(({ id, title, summary }) => ({
      '@type': 'Service', name: title, description: summary,
      provider: { '@type': 'Organization', name: 'HK Tech Solutions' },
      ...(canonical ? { url: canonical + '#' + id } : {})
    }));
  }
  return `<!doctype html>
<html lang="en"${config.googleAnalyticsId ? ` data-analytics="${escapeHtml(config.googleAnalyticsId)}"` : ''}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#f8f3ea">
<title>${escapeHtml(title)}</title>
<meta name="description" content="${escapeHtml(description)}">
${config.sites || slug === '404' || (slug === 'contact' && !config.sites && !config.formEndpoint) ? '<meta name="robots" content="noindex,follow">' : ''}
${canonical ? `<link rel="canonical" href="${escapeHtml(canonical)}"><meta property="og:url" content="${escapeHtml(canonical)}">` : ''}
<meta property="og:site_name" content="HK Tech Solutions">
<meta property="og:type" content="website">
<meta property="og:title" content="${escapeHtml(title)}">
<meta property="og:description" content="${escapeHtml(description)}">
<meta property="og:image" content="${escapeHtml(socialImage)}">
<meta property="og:image:alt" content="Sandstone steps with a rising burgundy line">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${escapeHtml(title)}">
<meta name="twitter:description" content="${escapeHtml(description)}">
<meta name="twitter:image" content="${escapeHtml(socialImage)}">
<meta name="twitter:image:alt" content="Sandstone steps with a rising burgundy line">
${config.searchConsoleVerification ? `<meta name="google-site-verification" content="${escapeHtml(config.searchConsoleVerification)}">` : ''}
<link rel="icon" href="${base}assets/mark.svg" type="image/svg+xml">
<link rel="stylesheet" href="${base}assets/fonts.css">
<link rel="stylesheet" href="${base}assets/site.css${assetVersion}">
<script defer src="${base}assets/site.js${assetVersion}"></script>
${slug !== '404' ? `<script type="application/ld+json">${JSON.stringify(schema).replace(/</g, '\\u003c')}</script>` : ''}
</head>
<body id="top">
${header(base, slug)}
<main id="main" tabindex="-1">${body(base, config)}</main>
${footer(base, config)}
${consent(config)}
</body>
</html>
`;
}

function portableNotFound() {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex,follow">
<title>Page Not Found | HK Tech Solutions</title>
<style>
  body { margin: 0; background: #f8f3ea; color: #0f0f0f; font: 1rem/1.6 system-ui, sans-serif; }
  main { width: min(100% - 3rem, 40rem); margin: clamp(3rem, 12vw, 8rem) auto; }
  h1 { font: 600 clamp(2.4rem, 7vw, 4.5rem)/1.1 Georgia, serif; margin: .6rem 0; }
  a { color: #55090a; }
</style>
</head>
<body>
<main>
  <p>HK Tech Solutions</p>
  <h1>Page not found</h1>
  <p>Find our services and approach on the homepage.</p>
  <a id="home-link" href="/">Back to home</a>
</main>
<script>
  const project = location.pathname.split('/')[1];
  if (location.hostname.endsWith('.github.io') && project) {
    const home = '/' + project + '/';
    fetch(home + 'assets/mark.svg', { method: 'HEAD' })
      .then((response) => {
        if (response.ok && response.headers.get('content-type')?.includes('image/svg+xml')) {
          document.getElementById('home-link').href = home;
        }
      })
      .catch(() => {});
  }
</script>
</body>
</html>
`;
}

document.documentElement.classList.add('has-js');

const menu = document.querySelector('.mobile-toggle');
const nav = document.querySelector('#site-nav');
if (menu && nav) {
  const compactNav = matchMedia('(max-width: 980px)');
  function toggleMenu(open) {
    menu.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('is-open', open);
    nav.inert = compactNav.matches && !open;
  }
  toggleMenu(false);
  menu.addEventListener('click', () => toggleMenu(menu.getAttribute('aria-expanded') === 'false'));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
      toggleMenu(false);
      menu.focus();
    }
  });
  nav.addEventListener('click', (event) => {
    if (event.target.closest('a')) toggleMenu(false);
  });
  document.addEventListener('pointerdown', (event) => {
    if (nav.classList.contains('is-open') && !nav.contains(event.target) && !menu.contains(event.target)) {
      toggleMenu(false);
    }
  }, { passive: true });
  compactNav.addEventListener('change', () => toggleMenu(false));
}

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const reactiveSurfaces = document.querySelectorAll('.hero-art, .service-card');
let motionFrame = 0;
let activeSurface;
let tapFeedback;

for (const surface of reactiveSurfaces) {
  surface.addEventListener('pointermove', (event) => {
    if (reducedMotion.matches || event.pointerType === 'touch') return;
    cancelAnimationFrame(motionFrame);
    motionFrame = requestAnimationFrame(() => {
      const bounds = surface.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width - 0.5;
      const y = (event.clientY - bounds.top) / bounds.height - 0.5;
      surface.style.setProperty('--pointer-x', (50 + x * 100) + '%');
      surface.style.setProperty('--pointer-y', (50 + y * 100) + '%');
      if (surface.classList.contains('hero-art')) {
        surface.style.setProperty('--art-x', x * -14 + 'px');
        surface.style.setProperty('--art-y', y * -10 + 'px');
      }
      surface.classList.add('is-pointed');
      activeSurface = surface;
    });
  }, { passive: true });
  surface.addEventListener('pointerleave', () => {
    cancelAnimationFrame(motionFrame);
    surface.classList.remove('is-pointed');
    if (activeSurface === surface) activeSurface = undefined;
  });
}

reducedMotion.addEventListener('change', () => {
  cancelAnimationFrame(motionFrame);
  tapFeedback?.cancel();
  activeSurface?.classList.remove('is-pointed');
  activeSurface = undefined;
});

document.addEventListener('pointerdown', (event) => {
  if (reducedMotion.matches || event.pointerType !== 'touch' || !event.isPrimary) return;
  const target = event.target.closest('.button, .mobile-toggle, .nav-items > a, .hero-art');
  if (!target?.animate || target.matches(':disabled')) return;
  tapFeedback?.cancel();
  tapFeedback = target.animate(
    [{ scale: '1' }, { scale: '0.98', offset: 0.32 }, { scale: '1' }],
    { duration: 280, easing: 'cubic-bezier(0.2, 0.65, 0.3, 1)' }
  );
}, { passive: true });
document.addEventListener('pointercancel', () => tapFeedback?.cancel(), { passive: true });

if ('IntersectionObserver' in window && !reducedMotion.matches) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      if (!reducedMotion.matches) entry.target.classList.add('reveal');
      observer.unobserve(entry.target);
    }
  }, { threshold: 0.12 });
  document.querySelectorAll('[data-reveal]').forEach((section) => {
    if (section.getBoundingClientRect().top >= innerHeight) observer.observe(section);
  });
}

const form = document.querySelector('#contact-form');
if (form) {
  const service = form.elements.service;
  const requested = new URLSearchParams(location.search).get('interest');
  const matching = Array.from(service.options).find((option) => option.dataset.keys?.split(' ').includes(requested));
  if (matching) service.value = matching.value;

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const button = form.querySelector('button[type="submit"]');
    const status = document.querySelector('#form-status');
    const confirmation = document.querySelector('#form-confirmation');
    confirmation.hidden = true;
    status.textContent = 'Sending your enquiry…';
    button.disabled = true;
    try {
      const response = await fetch(form.action, {
        method: 'POST',
        body: new FormData(form),
        headers: { Accept: 'application/json' }
      });
      const result = await response.json();
      if (!response.ok || result.ok !== true) {
        const message = result.error || result.errors?.map((error) => error.message).filter(Boolean).join(' ');
        status.textContent = message || 'Your enquiry could not be sent. Please try again.';
        return;
      }
      form.reset();
      status.textContent = '';
      confirmation.textContent = result.reference
        ? 'Your enquiry was received. Reference ' + result.reference + '.'
        : 'Your enquiry was received. Thank you for contacting HK Tech Solutions.';
      confirmation.hidden = false;
      confirmation.focus();
    } catch {
      status.textContent = 'Delivery could not be confirmed. Please check your connection and try again.';
    } finally {
      button.disabled = false;
    }
  });
}

const analyticsId = document.documentElement.dataset.analytics;
if (analyticsId) {
  const notice = document.querySelector('#cookie-note');
  const settings = document.querySelector('#cookie-settings');
  const storageKey = 'hk-analytics-consent';
  const disableKey = 'ga-disable-' + analyticsId;
  let current;
  try { current = localStorage.getItem(storageKey); } catch {}
  let loaded = false;
  function startAnalytics() {
    window[disableKey] = false;
    if (loaded) return;
    loaded = true;
    window.dataLayer = window.dataLayer || [];
    function gtag() { window.dataLayer.push(arguments); }
    gtag('js', new Date());
    gtag('config', analyticsId, { cookie_domain: location.hostname });
    const tag = document.createElement('script');
    tag.async = true;
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(analyticsId);
    document.head.append(tag);
  }
  function setConsent(consent) {
    try { localStorage.setItem(storageKey, consent); } catch {}
    notice.hidden = true;
    if (consent === 'yes') startAnalytics();
    else {
      window[disableKey] = true;
      for (const entry of document.cookie.split(';')) {
        const name = entry.trim().split('=')[0];
        if (name === '_ga' || name.startsWith('_ga_')) {
          for (const domain of ['', location.hostname, '.' + location.hostname]) {
            document.cookie = name + '=; Max-Age=0; path=/' + (domain && '; domain=' + domain);
          }
        }
      }
    }
    settings.focus();
  }
  settings.addEventListener('click', () => {
    notice.hidden = false;
    notice.querySelector('button').focus();
  });
  notice.querySelector('[data-consent="yes"]').addEventListener('click', () => setConsent('yes'));
  notice.querySelector('[data-consent="no"]').addEventListener('click', () => setConsent('no'));
  if (current === 'yes') startAnalytics();
  else if (current !== 'no') notice.hidden = false;
}

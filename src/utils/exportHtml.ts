import type { BusinessSite } from '../types/site';

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c').replace(/>/g, '\\u003e');
}

export function getBusinessSubdomainHost(slug: string): string {
  const clean =
    slug
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 63) || 'your-business';
  return `${clean}.local-business.co.in`;
}

export function getBusinessSubdomainUrl(slug: string): string {
  return `https://${getBusinessSubdomainHost(slug)}`;
}

export function sanitizeExternalUrl(url: string): string {
  try {
    const parsed = new URL(url);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    // Fall back safely
  }
  return 'https://www.google.com/maps';
}

export function buildWhatsAppLink(whatsapp: string, businessName: string): string {
  const digits = whatsapp.replace(/[^\d]/g, '');
  const message = encodeURIComponent(
    `Hi ${businessName}, I found your website on local-business.co.in and would like to enquire.`
  );
  if (!digits) {
    return `https://wa.me/?text=${message}`;
  }
  return `https://wa.me/${digits}?text=${message}`;
}

export function generateStandaloneHtml(site: BusinessSite): string {
  const isDark = site.theme === 'slate';
  const isWarm = site.theme === 'storefront';

  const bg = isDark ? '#0F172A' : isWarm ? '#F7F5F0' : '#FFFFFF';
  const surface = isDark ? '#1E293B' : isWarm ? '#FFFFFF' : '#F8FAFC';
  const text = isDark ? '#F8FAFC' : '#0F172A';
  const muted = isDark ? '#94A3B8' : '#475569';
  const border = isDark ? 'rgba(255,255,255,0.1)' : '#E2E8F0';
  const accent = isDark ? '#38BDF8' : isWarm ? '#065F46' : '#1D4ED8';
  const accentText = isDark ? '#0F172A' : '#FFFFFF';

  const subdomainHost = getBusinessSubdomainHost(site.slug);
  const canonicalUrl = `${getBusinessSubdomainUrl(site.slug)}/`;
  const whatsappUrl = buildWhatsAppLink(site.whatsapp || site.phone, site.name);
  const mapsUrl = sanitizeExternalUrl(site.googleProfileUrl);

  const localBusinessSchema = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: site.name,
    description: site.description,
    url: canonicalUrl,
    telephone: site.phone || undefined,
    email: site.email || undefined,
    priceRange: site.priceRange || undefined,
    address: {
      '@type': 'PostalAddress',
      streetAddress: site.address,
      addressLocality: site.city,
      addressCountry: 'IN',
    },
    sameAs: [mapsUrl],
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: site.rating,
      reviewCount: site.reviewCount,
    },
  };

  const servicesHtml = site.services
    .map(
      (srv) => `
      <div class="card">
        <div class="card-head">
          <h3>${escapeHtml(srv.name)}</h3>
          ${srv.price ? `<span class="price">${escapeHtml(srv.price)}</span>` : ''}
        </div>
        <p>${escapeHtml(srv.description)}</p>
      </div>`
    )
    .join('');

  const hoursHtml = site.hours
    .map(
      (h) => `
      <div class="row">
        <span>${escapeHtml(h.day)}</span>
        <span class="mono">${escapeHtml(h.time)}</span>
      </div>`
    )
    .join('');

  const reviewsHtml = site.reviews
    .map(
      (r) => `
      <blockquote class="review">
        <p>“${escapeHtml(r.text)}”</p>
        <footer><strong>${escapeHtml(r.author)}</strong> · ${escapeHtml(String(r.rating))} / 5 · ${escapeHtml(r.date)}</footer>
      </blockquote>`
    )
    .join('');

  return `<!doctype html>
<html lang="en-IN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(site.name)} – ${escapeHtml(site.category)} in ${escapeHtml(site.city)}</title>
  <meta name="description" content="${escapeHtml(site.tagline)} ${escapeHtml(site.address)}" />
  <meta name="robots" content="index, follow" />
  <link rel="canonical" href="${escapeHtml(canonicalUrl)}" />
  <meta property="og:type" content="website" />
  <meta property="og:locale" content="en_IN" />
  <meta property="og:url" content="${escapeHtml(canonicalUrl)}" />
  <meta property="og:title" content="${escapeHtml(site.name)} – ${escapeHtml(site.city)}" />
  <meta property="og:description" content="${escapeHtml(site.tagline)}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${escapeHtml(site.name)} – ${escapeHtml(site.city)}" />
  <meta name="twitter:description" content="${escapeHtml(site.tagline)}" />
  <script type="application/ld+json">${safeJsonLd(localBusinessSchema)}</script>
  <style>
    *, *::before, *::after { box-sizing: border-box; }
    body { margin: 0; font-family: system-ui, -apple-system, 'Segoe UI', sans-serif; background: ${bg}; color: ${text}; line-height: 1.6; }
    a { color: inherit; }
    .container { max-width: 1024px; margin: 0 auto; padding: 0 24px; }
    header { border-bottom: 1px solid ${border}; padding: 18px 0; }
    .nav { display: flex; justify-content: space-between; align-items: center; gap: 16px; flex-wrap: wrap; }
    .brand { font-size: 18px; font-weight: 700; text-decoration: none; }
    .btn { display: inline-block; background: ${accent}; color: ${accentText}; text-decoration: none; padding: 10px 18px; border-radius: 8px; font-weight: 600; font-size: 14px; }
    .btn-outline { display: inline-block; border: 1px solid ${border}; color: ${text}; text-decoration: none; padding: 10px 18px; border-radius: 8px; font-weight: 600; font-size: 14px; }
    .hero { padding: 64px 0 48px; border-bottom: 1px solid ${border}; }
    .meta { font-size: 13px; color: ${muted}; margin-bottom: 12px; }
    h1 { font-size: clamp(2rem, 4vw, 3.2rem); line-height: 1.1; margin: 0 0 16px; letter-spacing: -0.02em; }
    .lead { font-size: 18px; color: ${muted}; max-width: 64ch; margin: 0 0 28px; }
    .actions { display: flex; gap: 12px; flex-wrap: wrap; }
    section { padding: 48px 0; border-bottom: 1px solid ${border}; }
    h2 { font-size: 24px; margin: 0 0 24px; letter-spacing: -0.015em; }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 16px; }
    .card { background: ${surface}; border: 1px solid ${border}; border-radius: 10px; padding: 20px; }
    .card-head { display: flex; justify-content: space-between; align-items: baseline; gap: 12px; margin-bottom: 8px; }
    .card h3 { font-size: 16px; margin: 0; }
    .card p { font-size: 14px; color: ${muted}; margin: 0; }
    .price { font-family: ui-monospace, monospace; font-size: 13px; font-weight: 600; }
    .split { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 32px; }
    .row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid ${border}; font-size: 14px; }
    .mono { font-family: ui-monospace, monospace; font-variant-numeric: tabular-nums; }
    .review { margin: 0; background: ${surface}; border: 1px solid ${border}; border-radius: 10px; padding: 20px; }
    .review p { margin: 0 0 12px; font-size: 15px; }
    .review footer { font-size: 13px; color: ${muted}; }
    .site-footer { padding: 32px 0; font-size: 13px; color: ${muted}; display: flex; justify-content: space-between; flex-wrap: wrap; gap: 12px; }
  </style>
</head>
<body>
  <header>
    <div class="container nav">
      <a class="brand" href="#top">${escapeHtml(site.name)}</a>
      <div class="actions">
        <a class="btn" href="${escapeHtml(whatsappUrl)}" target="_blank" rel="noopener noreferrer">WhatsApp Enquiry</a>
      </div>
    </div>
  </header>

  <main id="top">
    <div class="container hero">
      <div class="meta">${escapeHtml(site.category)} · ${escapeHtml(site.neighborhood)}, ${escapeHtml(site.city)} · Rated ${escapeHtml(String(site.rating))} (${escapeHtml(String(site.reviewCount))} Google reviews)</div>
      <h1>${escapeHtml(site.tagline)}</h1>
      <p class="lead">${escapeHtml(site.description)}</p>
      <div class="actions">
        <a class="btn" href="${escapeHtml(whatsappUrl)}" target="_blank" rel="noopener noreferrer">Message on WhatsApp</a>
        ${site.phone ? `<a class="btn-outline" href="tel:${escapeHtml(site.phone.replace(/[^\d+]/g, ''))}">Call ${escapeHtml(site.phone)}</a>` : ''}
        <a class="btn-outline" href="${escapeHtml(mapsUrl)}" target="_blank" rel="noopener noreferrer">Google Maps Directions</a>
      </div>
    </div>

    <section>
      <div class="container">
        <h2>Services &amp; Offerings</h2>
        <div class="grid">${servicesHtml}</div>
      </div>
    </section>

    <section>
      <div class="container split">
        <div>
          <h2>Visit Us</h2>
          <p>${escapeHtml(site.address)}</p>
          ${site.phone ? `<p>Phone: <span class="mono">${escapeHtml(site.phone)}</span></p>` : ''}
          ${site.email ? `<p>Email: ${escapeHtml(site.email)}</p>` : ''}
          <p><a class="btn-outline" href="${escapeHtml(mapsUrl)}" target="_blank" rel="noopener noreferrer">Open in Google Maps</a></p>
        </div>
        <div>
          <h2>Opening Hours</h2>
          ${hoursHtml}
        </div>
      </div>
    </section>

    ${
      site.reviews.length > 0
        ? `<section>
      <div class="container">
        <h2>Customer Feedback</h2>
        <div class="grid">${reviewsHtml}</div>
      </div>
    </section>`
        : ''
    }
  </main>

  <footer class="container site-footer">
    <span>© ${new Date().getFullYear()} ${escapeHtml(site.name)} · ${escapeHtml(site.city)}</span>
    <span>Free lifetime website hosted at ${escapeHtml(subdomainHost)}</span>
  </footer>
</body>
</html>`;
}

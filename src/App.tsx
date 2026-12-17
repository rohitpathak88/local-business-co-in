import React, { useState, useEffect, useRef } from 'react';
import {
  ArrowRight,
  Loader2,
  ExternalLink,
  Download,
  Trash2,
  Check,
  AlertCircle,
  MessageCircle,
} from 'lucide-react';
import type { BusinessSite, ClaimSubmission } from './types/site';
import {
  HERO_IMAGE,
  SHOWCASE_ITEMS,
  QUICK_TRY_QUERIES,
  OWNER_TESTIMONIALS,
} from './data/showcases';
import { SiteStudio } from './components/SiteStudio';
import { ClaimFormSection } from './components/ClaimFormSection';
import {
  generateStandaloneHtml,
  getBusinessSubdomainHost,
  getBusinessSubdomainUrl,
} from './utils/exportHtml';

const STORAGE_SITES_KEY = 'local_business_co_in_sites_v1';
const STORAGE_CLAIMS_KEY = 'local_business_co_in_claims_v1';
const SUPPORT_WHATSAPP_DISPLAY = '+91910054776';
const SUPPORT_WHATSAPP_DIGITS = '91910054776';

function buildSupportWhatsAppUrl(gbpLink?: string): string {
  const cleanLink = gbpLink?.trim();
  const message = cleanLink
    ? `Hi local-business.co.in, here is my Google Business Profile link for my free lifetime website: ${cleanLink}`
    : 'Hi local-business.co.in, here is my Google Business Profile link for my free lifetime website:';
  return `https://wa.me/${SUPPORT_WHATSAPP_DIGITS}?text=${encodeURIComponent(message)}`;
}

function loadStoredJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [profileInput, setProfileInput] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [genError, setGenError] = useState('');
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [failedShowcaseImgs, setFailedShowcaseImgs] = useState<Record<string, boolean>>({});

  const [savedSites, setSavedSites] = useState<BusinessSite[]>(() =>
    loadStoredJson<BusinessSite[]>(STORAGE_SITES_KEY, [])
  );
  const [submissions, setSubmissions] = useState<ClaimSubmission[]>(() =>
    loadStoredJson<ClaimSubmission[]>(STORAGE_CLAIMS_KEY, [])
  );

  // Active site displayed in the live interactive Studio
  const [activeSite, setActiveSite] = useState<BusinessSite | null>(null);

  const inputRef = useRef<HTMLInputElement>(null);
  const studioContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_SITES_KEY, JSON.stringify(savedSites));
    } catch {
      // Ignore storage quota issues
    }
  }, [savedSites]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_CLAIMS_KEY, JSON.stringify(submissions));
    } catch {
      // Ignore storage quota issues
    }
  }, [submissions]);

  // Dynamic SEO title & canonical URL sync
  useEffect(() => {
    const defaultTitle = 'local-business.co.in – Free Lifetime Local Business Website';
    document.title = activeSite
      ? `${activeSite.name} (${getBusinessSubdomainHost(activeSite.slug)}) – local-business.co.in`
      : defaultTitle;

    const canonicalHref = `${window.location.origin}${window.location.pathname}`;
    const canonicalEl = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (canonicalEl && window.location.hostname.endsWith('local-business.co.in')) {
      canonicalEl.href = canonicalHref;
    }
    const ogUrlEl = document.querySelector<HTMLMetaElement>('meta[property="og:url"]');
    if (ogUrlEl && window.location.hostname.endsWith('local-business.co.in')) {
      ogUrlEl.content = canonicalHref;
    }
  }, [activeSite]);

  const scrollToStudio = () => {
    setTimeout(() => {
      studioContainerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
  };

  const focusGeneratorInput = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setTimeout(() => {
      inputRef.current?.focus();
    }, 250);
  };

  const runSiteGeneration = async (queryText: string) => {
    const trimmed = queryText.trim();
    if (trimmed.length < 3) {
      setGenError('Paste your Google Business Profile link or enter your business name and city.');
      return;
    }

    setGenError('');
    setIsGenerating(true);

    try {
      const response = await fetch('/api/generate-site', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: trimmed }),
      });

      const payload = (await response.json()) as { site?: BusinessSite; error?: string };

      if (!response.ok || !payload.site) {
        setGenError(
          payload.error ||
            'Could not read that business profile. Try pasting the business name along with its city.'
        );
        return;
      }

      const generated = payload.site;
      setActiveSite(generated);
      setSavedSites((prev) => [generated, ...prev.filter((s) => s.id !== generated.id)]);
      scrollToStudio();
    } catch {
      setGenError(
        'Network error while building your site. Please check your connection and try again.'
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const handleGeneratorSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runSiteGeneration(profileInput);
  };

  const handleQuickTry = (query: string) => {
    setProfileInput(query);
    runSiteGeneration(query);
  };

  const handleUpdateActiveSite = (updated: BusinessSite) => {
    setActiveSite(updated);
    setSavedSites((prev) => {
      const exists = prev.some((item) => item.id === updated.id);
      if (exists) {
        return prev.map((item) => (item.id === updated.id ? updated : item));
      }
      return prev;
    });
  };

  const handleClaimSite = (site: BusinessSite, ownerPhone: string, ownerEmail: string) => {
    const claimedSite: BusinessSite = {
      ...site,
      phone: ownerPhone || site.phone,
      whatsapp: ownerPhone ? ownerPhone.replace(/[^\d]/g, '') : site.whatsapp,
      email: ownerEmail || site.email,
      claimed: true,
    };

    setActiveSite(claimedSite);
    setSavedSites((prev) => {
      const filtered = prev.filter((item) => item.id !== claimedSite.id);
      return [claimedSite, ...filtered];
    });

    const newClaim: ClaimSubmission = {
      id: `claim_${Date.now()}`,
      businessName: claimedSite.name,
      slug: claimedSite.slug,
      googleProfileUrl: claimedSite.googleProfileUrl,
      ownerPhone,
      ownerEmail,
      city: claimedSite.city,
      submittedAt: new Date().toISOString(),
    };
    setSubmissions((prev) => [newClaim, ...prev]);
  };

  const handleDirectSubmission = (submission: Omit<ClaimSubmission, 'id' | 'submittedAt'>) => {
    const record: ClaimSubmission = {
      ...submission,
      id: `claim_${Date.now()}`,
      submittedAt: new Date().toISOString(),
    };
    setSubmissions((prev) => [record, ...prev]);
  };

  const handleOpenShowcase = (site: BusinessSite) => {
    setActiveSite({ ...site });
    scrollToStudio();
  };

  const handleDownloadSavedHtml = (site: BusinessSite) => {
    const html = generateStandaloneHtml(site);
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${site.slug || 'local-business'}.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleRemoveSavedSite = (id: string) => {
    setSavedSites((prev) => prev.filter((item) => item.id !== id));
    if (activeSite?.id === id) {
      setActiveSite(null);
    }
  };

  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-xs">
        <div className="mx-auto max-w-7xl flex items-center justify-between gap-8 px-6 py-4">
          <a
            href="#top"
            className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            local-business.co.in
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
          >
            <a
              href="#how-it-works"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              How It Works
            </a>
            <a
              href="#examples"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Live Examples
            </a>
            <a
              href="#my-sites"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              My Sites{savedSites.length > 0 ? ` (${savedSites.length})` : ''}
            </a>
            <a
              href="#claim"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Claim Free
            </a>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={focusGeneratorInput}
              className="rounded-lg bg-blue-700 px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Get Free Site
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1">
        {/* Hero Section */}
        <section className="pt-12 pb-16 sm:pt-16 sm:pb-20">
          <div className="mx-auto max-w-7xl px-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
              {/* Left Proposition + Instant Profile Builder */}
              <div className="lg:col-span-7 flex flex-col justify-between">
                <div>
                  <p className="text-sm font-medium text-blue-700 mb-4">
                    Free lifetime websites for local businesses across India
                  </p>

                  <h1
                    className="font-display font-bold tracking-tight text-slate-900 leading-[1.06] mb-6"
                    style={{
                      fontSize: 'clamp(2.35rem, 4.2vw, 3.75rem)',
                      textWrap: 'balance',
                    }}
                  >
                    Share your Google Business Profile link. Get your website instantly.
                  </h1>

                  <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl mb-8">
                    Paste your Google Maps or Google Business Profile URL below. We create a free lifetime subdomain from your business name (like{' '}
                    <span className="font-mono text-[0.95em] text-slate-900">
                      yourbusiness.local-business.co.in
                    </span>
                    ) with your verified timings, address, services, and reviews — hosted free forever with zero renewal fees.
                  </p>

                  {/* Primary Instant Generator Form */}
                  <form onSubmit={handleGeneratorSubmit} className="mb-4">
                    <label htmlFor="gbp-query-input" className="sr-only">
                      Google Business Profile link or business name and city
                    </label>
                    <div className="flex flex-col sm:flex-row gap-2.5 p-2 rounded-xl border border-slate-300 bg-white focus-within:border-blue-700 focus-within:ring-2 focus-within:ring-blue-700/15 transition-all">
                      <input
                        ref={inputRef}
                        id="gbp-query-input"
                        type="text"
                        value={profileInput}
                        onChange={(e) => {
                          setProfileInput(e.target.value);
                          if (genError) setGenError('');
                        }}
                        placeholder="Paste Google Business Profile link (g.co/kgs/... or maps.app.goo.gl/...) or business name + city"
                        disabled={isGenerating}
                        className="flex-1 min-w-0 bg-transparent px-3 py-2.5 text-sm sm:text-base text-slate-900 placeholder:text-slate-400 focus:outline-none disabled:opacity-60"
                      />
                      <button
                        type="submit"
                        disabled={isGenerating}
                        className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-700 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-800 disabled:bg-blue-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        {isGenerating ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin" />
                            <span>Building Site…</span>
                          </>
                        ) : (
                          <>
                            <span>Build My Free Site</span>
                            <ArrowRight className="h-4 w-4" />
                          </>
                        )}
                      </button>
                    </div>

                    {genError && (
                      <div
                        role="alert"
                        className="mt-3 flex items-start gap-2 text-sm text-red-700"
                      >
                        <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
                        <span>{genError}</span>
                      </div>
                    )}
                  </form>

                  {/* Direct WhatsApp Option */}
                  <div className="mb-5 flex flex-wrap items-center gap-3 text-sm text-slate-700">
                    <span>Prefer WhatsApp?</span>
                    <a
                      href={buildSupportWhatsAppUrl(profileInput)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 font-semibold text-emerald-700 hover:text-emerald-800 underline underline-offset-4 transition-colors"
                    >
                      <MessageCircle className="h-4 w-4 shrink-0" />
                      <span>
                        WhatsApp your Google Business link to{' '}
                        <span className="font-mono tabular-nums">{SUPPORT_WHATSAPP_DISPLAY}</span>
                      </span>
                    </a>
                  </div>

                  {/* Quick-Try Real Indian Profiles */}
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-slate-500">
                    <span>Try a live build:</span>
                    {QUICK_TRY_QUERIES.map((sample, idx) => (
                      <React.Fragment key={sample.label}>
                        <button
                          type="button"
                          disabled={isGenerating}
                          onClick={() => handleQuickTry(sample.query)}
                          className="text-slate-700 underline decoration-slate-300 underline-offset-4 hover:text-blue-700 hover:decoration-blue-700 transition-colors disabled:opacity-50 cursor-pointer"
                        >
                          {sample.label}
                        </button>
                        {idx < QUICK_TRY_QUERIES.length - 1 && (
                          <span aria-hidden="true">·</span>
                        )}
                      </React.Fragment>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right Editorial Hero Visual */}
              <div className="lg:col-span-5">
                <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-slate-100 h-full min-h-[300px]">
                  {!heroImgFailed ? (
                    <img
                      src={HERO_IMAGE}
                      alt="The Morning Grind specialty coffee storefront in Bengaluru"
                      referrerPolicy="no-referrer"
                      onError={() => setHeroImgFailed(true)}
                      className="h-full w-full object-cover aspect-[4/3] lg:aspect-auto"
                    />
                  ) : (
                    <div className="flex h-full min-h-[300px] flex-col justify-between bg-slate-900 p-8 text-white">
                      <p className="font-mono text-xs text-slate-400">
                        the-morning-grind.local-business.co.in
                      </p>
                      <div>
                        <p className="font-display text-2xl font-bold mb-2">The Morning Grind</p>
                        <p className="text-sm text-slate-300">
                          Specialty coffee &amp; artisan bakes · Bengaluru
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Measured contrast scrim for caption */}
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/90 via-slate-950/55 to-transparent px-5 pb-5 pt-14 text-white">
                    <p className="font-mono text-xs text-slate-200 truncate">
                      the-morning-grind.local-business.co.in
                    </p>
                    <p className="text-sm font-medium text-white mt-0.5">
                      Dedicated business subdomain — ₹0 lifetime hosting
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Full-width 4-column quantitative proof strip below hero split */}
            <div className="mt-14 border-y border-slate-200 py-7 grid grid-cols-2 lg:grid-cols-4 gap-8">
              <div>
                <p className="font-display text-2xl sm:text-3xl font-bold text-slate-900 font-mono tabular-nums">
                  ₹0
                </p>
                <p className="text-xs sm:text-sm text-slate-600 mt-1">
                  Lifetime hosting &amp; HTTPS renewal cost
                </p>
              </div>
              <div>
                <p className="font-display text-2xl sm:text-3xl font-bold text-slate-900 font-mono tabular-nums">
                  &lt; 30s
                </p>
                <p className="text-xs sm:text-sm text-slate-600 mt-1">
                  Google Profile link to live preview
                </p>
              </div>
              <div>
                <p className="font-display text-2xl sm:text-3xl font-bold text-slate-900 font-mono tabular-nums">
                  3 themes
                </p>
                <p className="text-xs sm:text-sm text-slate-600 mt-1">
                  Switch styles &amp; edit services anytime
                </p>
              </div>
              <div>
                <p className="font-display text-2xl sm:text-3xl font-bold text-slate-900 font-mono tabular-nums">
                  100%
                </p>
                <p className="text-xs sm:text-sm text-slate-600 mt-1">
                  Mobile-ready with direct WhatsApp &amp; Maps
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Live Interactive Website Studio (appears immediately after generating or picking a showcase) */}
        <div ref={studioContainerRef}>
          {activeSite && (
            <SiteStudio
              site={activeSite}
              onUpdateSite={handleUpdateActiveSite}
              onClaimSite={handleClaimSite}
              onClose={() => setActiveSite(null)}
            />
          )}
        </div>

        {/* How It Works & Asymmetric Capabilities Section */}
        <section id="how-it-works" className="py-20 sm:py-24 bg-white">
          <div className="mx-auto max-w-7xl px-6">
            <div className="max-w-2xl mb-12">
              <p className="text-xs font-medium text-slate-500 mb-2">
                How local-business.co.in works
              </p>
              <h2
                className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 mb-4"
                style={{ textWrap: 'balance' }}
              >
                Everything your customers check before visiting — published from one link.
              </h2>
              <p className="text-base text-slate-600 leading-relaxed">
                Most neighbourhood shops, clinics, cafés, and workshops already keep their Google Business Profile updated. We turn that listing into a permanent website you can put on visiting cards, Instagram bios, and Google itself.
              </p>
            </div>

            {/* Asymmetric Bento Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Step 01 - Wide */}
              <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-slate-50/70 p-7 sm:p-8 flex flex-col justify-between">
                <div>
                  <h3 className="font-display text-xl font-bold text-slate-900 mb-3">
                    01. Share your Google Business Profile link
                  </h3>
                  <p className="text-sm sm:text-base text-slate-600 leading-relaxed mb-6 max-w-xl">
                    Copy the short share link from Google Maps (<span className="font-mono text-xs text-slate-800">maps.app.goo.gl</span> or <span className="font-mono text-xs text-slate-800">g.co/kgs</span>) to build instantly above, or WhatsApp your Google Business link directly to{' '}
                    <a
                      href={buildSupportWhatsAppUrl()}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-mono text-sm font-semibold text-emerald-700 hover:underline tabular-nums"
                    >
                      {SUPPORT_WHATSAPP_DISPLAY}
                    </a>
                    .
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-5 border-t border-slate-200 text-sm text-slate-700">
                  <div className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-blue-700 shrink-0" />
                    <span>Verified address &amp; Maps directions</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-blue-700 shrink-0" />
                    <span>Operating hours &amp; holiday notes</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-blue-700 shrink-0" />
                    <span>Services, menu items &amp; ₹ pricing</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-blue-700 shrink-0" />
                    <span>Google rating &amp; customer reviews</span>
                  </div>
                </div>
              </div>

              {/* Step 02 - Narrow */}
              <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-7 sm:p-8 flex flex-col justify-between">
                <div>
                  <h3 className="font-display text-xl font-bold text-slate-900 mb-3">
                    02. Customize inline or export clean HTML
                  </h3>
                  <p className="text-sm sm:text-base text-slate-600 leading-relaxed mb-6">
                    Preview your site on both desktop and mobile screens right away. Switch between Editorial, Storefront, and Modern Slate themes, edit your WhatsApp number or prices inline, and download a standalone HTML copy whenever you want.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handleOpenShowcase(SHOWCASE_ITEMS[0].site)}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-blue-700 hover:text-blue-800 hover:underline underline-offset-4 self-start cursor-pointer"
                >
                  <span>Open interactive studio preview</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>

              {/* Step 03 - Cost Comparison */}
              <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-7 sm:p-8">
                <h3 className="font-display text-xl font-bold text-slate-900 mb-3">
                  03. Free for life — no hidden renewals
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed mb-6">
                  Traditional local agencies charge upfront design fees plus annual server renewals that force small shops offline when bills lapse.
                </p>

                <div className="divide-y divide-slate-200 text-sm">
                  <div className="flex items-center justify-between py-2.5">
                    <span className="font-medium text-slate-900">local-business.co.in</span>
                    <span className="font-mono font-semibold text-emerald-700 tabular-nums">
                      ₹0 / lifetime
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-2.5 text-slate-500">
                    <span>Typical agency brochure site</span>
                    <span className="font-mono tabular-nums">₹18,000 + ₹6,000/yr</span>
                  </div>
                  <div className="flex items-center justify-between py-2.5 text-slate-500">
                    <span>DIY drag-and-drop builder</span>
                    <span className="font-mono tabular-nums">₹9,600 – ₹18,000/yr</span>
                  </div>
                </div>
              </div>

              {/* Step 04 - Built for Indian Customers */}
              <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-slate-900 text-slate-100 p-7 sm:p-8 flex flex-col justify-between">
                <div>
                  <h3 className="font-display text-xl font-bold text-white mb-3">
                    04. Direct WhatsApp enquiries &amp; local Google discovery
                  </h3>
                  <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl mb-6">
                    Every page generated on local-business.co.in includes a pre-filled WhatsApp enquiry button, one-tap click-to-call for mobile visitors, and clean semantic HTML built to load fast on Indian 4G networks.
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 pt-5 border-t border-slate-800">
                  <span className="font-mono text-xs text-slate-300">
                    https://your-business.local-business.co.in
                  </span>
                  <button
                    type="button"
                    onClick={focusGeneratorInput}
                    className="inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-xs font-semibold text-slate-900 hover:bg-slate-100 transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <span>Claim Your Subdomain Now</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Live Examples & Proof of Impact */}
        <section id="examples" className="border-t border-slate-200 bg-slate-50/70 py-20 sm:py-24">
          <div className="mx-auto max-w-7xl px-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
              <div className="max-w-2xl">
                <p className="text-xs font-medium text-slate-500 mb-2">
                  Live Showcase &amp; Measurable Outcomes
                </p>
                <h2
                  className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900"
                  style={{ textWrap: 'balance' }}
                >
                  Inspect real local business sites built on local-business.co.in
                </h2>
              </div>
              <p className="text-sm text-slate-600 max-w-sm">
                Click any business below to open its full interactive website in the live studio, switch themes, or inspect mobile layout.
              </p>
            </div>

            {/* 3 Showcase Cards */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-16">
              {SHOWCASE_ITEMS.map((item) => {
                const { site } = item;
                const imgFailed = failedShowcaseImgs[site.id];

                return (
                  <article
                    key={site.id}
                    className="rounded-xl border border-slate-200 bg-white overflow-hidden flex flex-col justify-between"
                  >
                    <div>
                      <div className="aspect-[4/3] w-full overflow-hidden bg-slate-100 border-b border-slate-200">
                        {site.heroImage && !imgFailed ? (
                          <img
                            src={site.heroImage}
                            alt={`${site.name} in ${site.city}`}
                            referrerPolicy="no-referrer"
                            onError={() =>
                              setFailedShowcaseImgs((prev) => ({ ...prev, [site.id]: true }))
                            }
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full flex-col justify-end bg-slate-900 p-6 text-white">
                            <p className="font-display text-xl font-bold">{site.name}</p>
                            <p className="text-xs text-slate-300">{site.city}</p>
                          </div>
                        )}
                      </div>

                      <div className="p-6">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 mb-2">
                          <span>{site.category}</span>
                          <span aria-hidden="true">·</span>
                          <span>{site.city}</span>
                        </div>

                        <h3 className="font-display text-xl font-bold text-slate-900 mb-2">
                          {site.name}
                        </h3>

                        <p className="font-mono text-xs text-blue-700 mb-4 truncate">
                          {getBusinessSubdomainHost(site.slug)}
                        </p>

                        <div className="border-t border-slate-200 pt-4 mb-4">
                          <p className="text-sm font-semibold text-slate-900">
                            {item.metricHeadline}
                          </p>
                          <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                            {item.metricContext}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="px-6 pb-6">
                      <button
                        type="button"
                        onClick={() => handleOpenShowcase(site)}
                        className="w-full inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-900 hover:bg-slate-900 hover:text-white hover:border-slate-900 transition-colors cursor-pointer"
                      >
                        <span>Open Live Site</span>
                        <ExternalLink className="h-4 w-4" />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Adjacent Attributable Testimonials */}
            <div className="border-t border-slate-200 pt-12 grid grid-cols-1 md:grid-cols-2 gap-8">
              {OWNER_TESTIMONIALS.map((t) => (
                <blockquote key={t.name} className="flex flex-col justify-between">
                  <p className="text-base text-slate-800 leading-relaxed mb-5">
                    “{t.quote}”
                  </p>
                  <footer className="text-sm">
                    <p className="font-semibold text-slate-900">
                      {t.name} — {t.role}, {t.business}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {t.city} · {t.outcome}
                    </p>
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>
        </section>

        {/* My Generated & Claimed Sites Section */}
        <section id="my-sites" className="border-t border-slate-200 bg-white py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-6">
            <div className="flex flex-wrap items-baseline justify-between gap-4 mb-8">
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                  My Generated &amp; Claimed Sites
                </h2>
                <p className="text-sm text-slate-600 mt-1">
                  Websites you build from Google Business Profile links are saved right in your browser for instant editing and HTML download.
                </p>
              </div>
              <button
                type="button"
                onClick={focusGeneratorInput}
                className="text-sm font-semibold text-blue-700 hover:underline underline-offset-4 whitespace-nowrap cursor-pointer"
              >
                + Build another site
              </button>
            </div>

            {savedSites.length === 0 ? (
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="font-display text-base font-semibold text-slate-900">
                    No generated websites saved yet
                  </p>
                  <p className="text-sm text-slate-600 mt-1">
                    Paste your Google Business Profile link at the top of the page — your live website will appear here in seconds.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={focusGeneratorInput}
                  className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-slate-800 whitespace-nowrap shrink-0 self-start sm:self-center cursor-pointer"
                >
                  <span>Paste Google Link</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <div className="divide-y divide-slate-200 border-y border-slate-200">
                {savedSites.map((site) => (
                  <div
                    key={site.id}
                    className="py-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 mb-1">
                        <span>{site.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>{site.city}</span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={
                            site.claimed ? 'font-medium text-emerald-700' : 'text-slate-500'
                          }
                        >
                          {site.claimed ? 'Claimed free for life' : 'Draft preview'}
                        </span>
                      </div>
                      <p className="font-display text-lg font-bold text-slate-900 truncate">
                        {site.name}
                      </p>
                      <p className="font-mono text-xs text-blue-700 truncate">
                        {getBusinessSubdomainUrl(site.slug)}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleOpenShowcase(site)}
                        className="rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 whitespace-nowrap cursor-pointer"
                      >
                        Open in Studio
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDownloadSavedHtml(site)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100 whitespace-nowrap cursor-pointer"
                      >
                        <Download className="h-3.5 w-3.5" />
                        <span>HTML</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveSavedSite(site.id)}
                        aria-label={`Remove ${site.name}`}
                        className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:text-red-600 hover:border-red-200 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Direct Concierge Reservation Form */}
        <ClaimFormSection submissions={submissions} onSubmitClaim={handleDirectSubmission} />
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-slate-200 bg-slate-50 py-12">
        <div className="mx-auto max-w-7xl px-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <a
              href="#top"
              className="font-display text-base font-bold tracking-tight text-slate-900"
            >
              local-business.co.in
            </a>
            <p className="text-xs text-slate-500 mt-1">
              Free lifetime websites built from Google Business Profiles for local businesses across India.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs text-slate-600">
            <a href="#how-it-works" className="hover:text-slate-900 hover:underline">
              How It Works
            </a>
            <a href="#examples" className="hover:text-slate-900 hover:underline">
              Live Examples
            </a>
            <a href="#my-sites" className="hover:text-slate-900 hover:underline">
              My Sites
            </a>
            <a href="#claim" className="hover:text-slate-900 hover:underline">
              Claim Free
            </a>
            <a
              href={buildSupportWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-mono text-emerald-700 hover:text-emerald-800 hover:underline tabular-nums"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              <span>WhatsApp {SUPPORT_WHATSAPP_DISPLAY}</span>
            </a>
            <a
              href="mailto:hello@local-business.co.in"
              className="font-mono text-slate-700 hover:text-slate-900 hover:underline"
            >
              hello@local-business.co.in
            </a>
          </div>
        </div>
        <div className="mx-auto max-w-7xl px-6 mt-8 pt-6 border-t border-slate-200/80 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-400">
          <span>© {new Date().getFullYear()} local-business.co.in. All rights reserved.</span>
          <span>Zero hosting fees · Zero annual renewals</span>
        </div>
      </footer>
    </div>
  );
}

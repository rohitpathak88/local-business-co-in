import React, { useState } from 'react';
import {
  MapPin,
  Phone,
  Clock,
  Star,
  ArrowUpRight,
  MessageCircle,
  Check,
  Navigation,
  Mail,
} from 'lucide-react';
import type { BusinessSite } from '../types/site';
import {
  buildWhatsAppLink,
  getBusinessSubdomainHost,
  sanitizeExternalUrl,
} from '../utils/exportHtml';

interface GeneratedSiteViewProps {
  site: BusinessSite;
  compactMobile?: boolean;
}

export const GeneratedSiteView: React.FC<GeneratedSiteViewProps> = ({
  site,
  compactMobile = false,
}) => {
  const [imageError, setImageError] = useState(false);
  const [enquiryOpen, setEnquiryOpen] = useState(false);
  const [enquiryName, setEnquiryName] = useState('');
  const [enquiryPhone, setEnquiryPhone] = useState('');
  const [enquiryNote, setEnquiryNote] = useState('');
  const [enquirySent, setEnquirySent] = useState(false);

  const isDark = site.theme === 'slate';
  const isWarm = site.theme === 'storefront';

  const canvasClass = isDark
    ? 'bg-slate-950 text-slate-100'
    : isWarm
      ? 'bg-[#F6F5F1] text-slate-900'
      : 'bg-white text-slate-900';

  const surfaceClass = isDark
    ? 'bg-slate-900 border-slate-800'
    : isWarm
      ? 'bg-white border-stone-200'
      : 'bg-slate-50 border-slate-200';

  const borderClass = isDark
    ? 'border-slate-800'
    : isWarm
      ? 'border-stone-200'
      : 'border-slate-200';

  const mutedClass = isDark ? 'text-slate-400' : 'text-slate-600';

  const primaryBtnClass = isDark
    ? 'bg-sky-400 text-slate-950 hover:bg-sky-300'
    : isWarm
      ? 'bg-emerald-900 text-white hover:bg-emerald-800'
      : 'bg-blue-700 text-white hover:bg-blue-800';

  const outlineBtnClass = isDark
    ? 'border-slate-700 text-slate-100 hover:bg-slate-800'
    : 'border-slate-300 text-slate-900 hover:bg-slate-100';

  const whatsappHref = buildWhatsAppLink(site.whatsapp || site.phone, site.name);
  const mapsHref = sanitizeExternalUrl(site.googleProfileUrl);

  const handleEnquirySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!enquiryName.trim() || !enquiryPhone.trim()) return;
    setEnquirySent(true);
    setTimeout(() => {
      setEnquiryName('');
      setEnquiryPhone('');
      setEnquiryNote('');
    }, 400);
  };

  return (
    <div className={`${canvasClass} min-h-full transition-colors duration-200`}>
      {/* Generated site top navigation */}
      <div className={`border-b ${borderClass} px-6 py-4`}>
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4">
          <span className="font-display text-base font-bold tracking-tight truncate">
            {site.name}
          </span>

          {!compactMobile && (
            <div className={`hidden sm:flex items-center gap-6 text-xs font-medium ${mutedClass}`}>
              <a href="#site-services" className="hover:underline whitespace-nowrap shrink-0">
                Services
              </a>
              <a href="#site-hours" className="hover:underline whitespace-nowrap shrink-0">
                Hours &amp; Location
              </a>
              {site.reviews.length > 0 && (
                <a href="#site-reviews" className="hover:underline whitespace-nowrap shrink-0">
                  Reviews
                </a>
              )}
            </div>
          )}

          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${primaryBtnClass}`}
          >
            <MessageCircle className="h-3.5 w-3.5" />
            <span>WhatsApp</span>
          </a>
        </div>
      </div>

      {/* Generated site hero */}
      <div className={`border-b ${borderClass} px-6 py-10 sm:py-14`}>
        <div
          className={`mx-auto max-w-5xl grid gap-8 items-stretch ${
            compactMobile ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-12'
          }`}
        >
          <div className={compactMobile ? '' : 'lg:col-span-7 flex flex-col justify-between'}>
            <div>
              <div className={`flex flex-wrap items-center gap-x-2 gap-y-1 text-xs ${mutedClass} mb-4`}>
                <span>{site.category}</span>
                <span aria-hidden="true">·</span>
                <span>
                  {site.neighborhood}, {site.city}
                </span>
                {site.establishedYear && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>Est. {site.establishedYear}</span>
                  </>
                )}
              </div>

              <h1
                className="font-display font-bold tracking-tight leading-[1.1] mb-4"
                style={{
                  fontSize: compactMobile ? '1.75rem' : 'clamp(1.9rem, 3.2vw, 2.85rem)',
                  textWrap: 'balance',
                }}
              >
                {site.tagline}
              </h1>

              <p className={`text-sm sm:text-base leading-relaxed max-w-2xl mb-6 ${mutedClass}`}>
                {site.description}
              </p>
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-3 mb-6">
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold whitespace-nowrap transition-colors ${primaryBtnClass}`}
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Enquire on WhatsApp</span>
                </a>

                {site.phone && (
                  <a
                    href={`tel:${site.phone.replace(/[^\d+]/g, '')}`}
                    className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-medium whitespace-nowrap transition-colors ${outlineBtnClass}`}
                  >
                    <Phone className="h-4 w-4" />
                    <span className="font-mono tabular-nums">{site.phone}</span>
                  </a>
                )}

                <a
                  href={mapsHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-medium whitespace-nowrap transition-colors ${outlineBtnClass}`}
                >
                  <Navigation className="h-4 w-4" />
                  <span>Directions</span>
                </a>
              </div>

              <div className={`flex flex-wrap items-center gap-x-5 gap-y-2 text-xs ${mutedClass}`}>
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                  <span className="font-mono tabular-nums font-semibold">
                    {site.rating.toFixed(1)}
                  </span>
                  <span className="font-mono tabular-nums">({site.reviewCount} Google reviews)</span>
                </span>
                <span aria-hidden="true">·</span>
                <span>{site.priceRange}</span>
              </div>
            </div>
          </div>

          <div className={compactMobile ? '' : 'lg:col-span-5'}>
            {site.heroImage && !imageError ? (
              <div className={`overflow-hidden rounded-xl border ${borderClass} h-full min-h-[220px]`}>
                <img
                  src={site.heroImage}
                  alt={`${site.name} in ${site.city}`}
                  referrerPolicy="no-referrer"
                  onError={() => setImageError(true)}
                  className="h-full w-full object-cover aspect-[4/3] lg:aspect-auto"
                />
              </div>
            ) : (
              <div
                className={`rounded-xl border ${surfaceClass} p-6 h-full min-h-[220px] flex flex-col justify-between`}
              >
                <div>
                  <p className={`text-xs font-mono ${mutedClass} mb-2`}>
                    {getBusinessSubdomainHost(site.slug)}
                  </p>
                  <p className="font-display text-2xl font-bold tracking-tight leading-snug mb-3">
                    {site.name}
                  </p>
                  <p className={`text-sm ${mutedClass}`}>{site.address}</p>
                </div>
                <div className={`pt-5 mt-5 border-t ${borderClass} space-y-2`}>
                  {site.highlights.slice(0, 3).map((item, idx) => (
                    <div key={idx} className="flex items-start gap-2 text-xs">
                      <Check className="h-3.5 w-3.5 mt-0.5 shrink-0 text-emerald-600" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Practical highlights strip */}
      {site.highlights.length > 0 && (
        <div className={`border-b ${borderClass} px-6 py-5`}>
          <div className="mx-auto max-w-5xl flex flex-wrap items-center gap-x-6 gap-y-2 text-xs">
            {site.highlights.map((item, index) => (
              <React.Fragment key={index}>
                <span className={mutedClass}>{item}</span>
                {index < site.highlights.length - 1 && (
                  <span className={mutedClass} aria-hidden="true">
                    ·
                  </span>
                )}
              </React.Fragment>
            ))}
          </div>
        </div>
      )}

      {/* Services & Offerings */}
      <section id="site-services" className={`border-b ${borderClass} px-6 py-12`}>
        <div className="mx-auto max-w-5xl">
          <div className="flex items-baseline justify-between gap-4 mb-7">
            <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight">
              Services &amp; Offerings
            </h2>
            <button
              type="button"
              onClick={() => {
                setEnquirySent(false);
                setEnquiryOpen((prev) => !prev);
              }}
              className={`text-xs font-semibold underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer ${
                isDark ? 'text-sky-400' : isWarm ? 'text-emerald-900' : 'text-blue-700'
              }`}
            >
              {enquiryOpen ? 'Close quick enquiry' : 'Send quick enquiry'}
            </button>
          </div>

          {enquiryOpen && (
            <div className={`mb-8 rounded-xl border p-5 ${surfaceClass}`}>
              {enquirySent ? (
                <div className="flex items-center justify-between gap-4 flex-wrap">
                  <div className="flex items-center gap-2.5 text-sm font-medium text-emerald-600">
                    <Check className="h-4 w-4 shrink-0" />
                    <span>Enquiry sent to {site.name}. They will reply on your phone shortly.</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setEnquiryOpen(false)}
                    className={`text-xs underline cursor-pointer ${mutedClass}`}
                  >
                    Dismiss
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={handleEnquirySubmit}
                  className={`grid gap-3 ${compactMobile ? 'grid-cols-1' : 'sm:grid-cols-4'}`}
                >
                  <input
                    type="text"
                    required
                    value={enquiryName}
                    onChange={(e) => setEnquiryName(e.target.value)}
                    placeholder="Your name"
                    className={`rounded-lg border px-3 py-2 text-sm bg-transparent ${borderClass} focus:outline-none focus:ring-2 focus:ring-blue-600`}
                  />
                  <input
                    type="tel"
                    required
                    value={enquiryPhone}
                    onChange={(e) => setEnquiryPhone(e.target.value)}
                    placeholder="Phone / WhatsApp"
                    className={`rounded-lg border px-3 py-2 text-sm bg-transparent ${borderClass} focus:outline-none focus:ring-2 focus:ring-blue-600`}
                  />
                  <input
                    type="text"
                    value={enquiryNote}
                    onChange={(e) => setEnquiryNote(e.target.value)}
                    placeholder="What do you need?"
                    className={`rounded-lg border px-3 py-2 text-sm bg-transparent ${borderClass} focus:outline-none focus:ring-2 focus:ring-blue-600`}
                  />
                  <button
                    type="submit"
                    className={`rounded-lg px-4 py-2 text-sm font-semibold cursor-pointer transition-colors ${primaryBtnClass}`}
                  >
                    Request Callback
                  </button>
                </form>
              )}
            </div>
          )}

          <div
            className={`grid gap-4 ${
              compactMobile ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'
            }`}
          >
            {site.services.map((service, idx) => (
              <div key={idx} className={`rounded-xl border p-5 ${surfaceClass}`}>
                <div className="flex items-baseline justify-between gap-4 mb-2">
                  <h3 className="font-display text-base font-semibold tracking-tight">
                    {service.name}
                  </h3>
                  {service.price && (
                    <span className="font-mono text-xs font-medium tabular-nums shrink-0">
                      {service.price}
                    </span>
                  )}
                </div>
                <p className={`text-sm leading-relaxed ${mutedClass}`}>{service.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Hours & Location */}
      <section id="site-hours" className={`border-b ${borderClass} px-6 py-12`}>
        <div
          className={`mx-auto max-w-5xl grid gap-10 ${
            compactMobile ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2'
          }`}
        >
          <div>
            <h2 className="font-display text-xl font-bold tracking-tight mb-5">
              Location &amp; Contact
            </h2>
            <div className="space-y-4 text-sm">
              <div className="flex items-start gap-3">
                <MapPin className={`h-4 w-4 mt-1 shrink-0 ${mutedClass}`} />
                <p className="leading-relaxed">{site.address}</p>
              </div>
              {site.phone && (
                <div className="flex items-center gap-3">
                  <Phone className={`h-4 w-4 shrink-0 ${mutedClass}`} />
                  <a
                    href={`tel:${site.phone.replace(/[^\d+]/g, '')}`}
                    className="font-mono tabular-nums hover:underline"
                  >
                    {site.phone}
                  </a>
                </div>
              )}
              {site.email && (
                <div className="flex items-center gap-3">
                  <Mail className={`h-4 w-4 shrink-0 ${mutedClass}`} />
                  <a href={`mailto:${site.email}`} className="hover:underline break-all">
                    {site.email}
                  </a>
                </div>
              )}
            </div>

            <div className="mt-6">
              <a
                href={mapsHref}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex items-center gap-1.5 text-sm font-semibold underline underline-offset-4 ${
                  isDark ? 'text-sky-400' : isWarm ? 'text-emerald-900' : 'text-blue-700'
                }`}
              >
                <span>Open location in Google Maps</span>
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </div>
          </div>

          <div>
            <h2 className="font-display text-xl font-bold tracking-tight mb-5 flex items-center gap-2">
              <Clock className={`h-4 w-4 ${mutedClass}`} />
              <span>Opening Hours</span>
            </h2>
            <div className={`divide-y ${isDark ? 'divide-slate-800' : 'divide-slate-200'}`}>
              {site.hours.map((row, idx) => (
                <div key={idx} className="flex items-center justify-between gap-4 py-3 text-sm">
                  <span className="font-medium">{row.day}</span>
                  <span className={`font-mono text-xs tabular-nums ${mutedClass}`}>{row.time}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Customer Reviews */}
      {site.reviews.length > 0 && (
        <section id="site-reviews" className={`border-b ${borderClass} px-6 py-12`}>
          <div className="mx-auto max-w-5xl">
            <div className="flex flex-wrap items-baseline justify-between gap-2 mb-7">
              <h2 className="font-display text-xl font-bold tracking-tight">
                Customer Reviews
              </h2>
              <p className={`text-xs font-mono tabular-nums ${mutedClass}`}>
                {site.rating.toFixed(1)} average from {site.reviewCount} Google reviews
              </p>
            </div>

            <div
              className={`grid gap-4 ${
                compactMobile ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-3'
              }`}
            >
              {site.reviews.map((review, idx) => (
                <blockquote key={idx} className={`rounded-xl border p-5 flex flex-col justify-between ${surfaceClass}`}>
                  <p className="text-sm leading-relaxed mb-4">“{review.text}”</p>
                  <footer className={`text-xs ${mutedClass}`}>
                    <span className={isDark ? 'text-slate-200 font-medium' : 'text-slate-900 font-medium'}>
                      {review.author}
                    </span>
                    <span aria-hidden="true"> · </span>
                    <span className="font-mono tabular-nums">{review.rating.toFixed(1)}/5</span>
                    <span aria-hidden="true"> · </span>
                    <span>{review.date}</span>
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Quiet generated site footer */}
      <footer className="px-6 py-7">
        <div
          className={`mx-auto max-w-5xl flex flex-wrap items-center justify-between gap-3 text-xs ${mutedClass}`}
        >
          <span>
            © {new Date().getFullYear()} {site.name} · {site.city}
          </span>
          <span className="font-mono">
            Powered free for life at {getBusinessSubdomainHost(site.slug)}
          </span>
        </div>
      </footer>
    </div>
  );
};

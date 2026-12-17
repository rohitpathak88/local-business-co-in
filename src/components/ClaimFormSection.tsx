import React, { useState } from 'react';
import { Check, ArrowRight, MessageCircle } from 'lucide-react';
import type { ClaimSubmission } from '../types/site';

const SUPPORT_WHATSAPP_DISPLAY = '+91910054776';
const SUPPORT_WHATSAPP_DIGITS = '91910054776';

interface ClaimFormSectionProps {
  submissions: ClaimSubmission[];
  onSubmitClaim: (submission: Omit<ClaimSubmission, 'id' | 'submittedAt'>) => void;
}

function makeSlug(name: string, city: string): string {
  return (
    `${name} ${city}`
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .trim()
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .slice(0, 48) || 'your-business'
  );
}

export const ClaimFormSection: React.FC<ClaimFormSectionProps> = ({
  submissions,
  onSubmitClaim,
}) => {
  const [businessName, setBusinessName] = useState('');
  const [googleProfileUrl, setGoogleProfileUrl] = useState('');
  const [city, setCity] = useState('');
  const [ownerPhone, setOwnerPhone] = useState('');
  const [ownerEmail, setOwnerEmail] = useState('');
  const [error, setError] = useState('');
  const [confirmedSlug, setConfirmedSlug] = useState<string | null>(null);

  const previewSlug = makeSlug(businessName || 'your-shop', city);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (businessName.trim().length < 2) {
      setError('Please enter your business name.');
      return;
    }
    if (googleProfileUrl.trim().length < 5) {
      setError('Please paste your Google Business Profile or Google Maps link.');
      return;
    }
    const phoneDigits = ownerPhone.replace(/[^\d]/g, '');
    if (phoneDigits.length < 10) {
      setError('Please enter a valid 10-digit WhatsApp or mobile number.');
      return;
    }
    if (!ownerEmail.includes('@') || !ownerEmail.includes('.')) {
      setError('Please enter a valid email address.');
      return;
    }

    const finalSlug = makeSlug(businessName, city);
    onSubmitClaim({
      businessName: businessName.trim(),
      slug: finalSlug,
      googleProfileUrl: googleProfileUrl.trim(),
      ownerPhone: ownerPhone.trim(),
      ownerEmail: ownerEmail.trim(),
      city: city.trim() || 'India',
    });

    setConfirmedSlug(finalSlug);
    setBusinessName('');
    setGoogleProfileUrl('');
    setCity('');
    setOwnerPhone('');
    setOwnerEmail('');
  };

  return (
    <section id="claim" className="border-t border-slate-200 bg-white py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-5">
            <p className="text-xs font-medium text-slate-500 mb-3">
              Free Lifetime Business Subdomain
            </p>
            <h2
              className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 mb-5"
              style={{ textWrap: 'balance' }}
            >
              WhatsApp your Google Business link to{' '}
              <span className="font-mono tabular-nums">{SUPPORT_WHATSAPP_DISPLAY}</span>
            </h2>
            <p className="text-base text-slate-600 leading-relaxed mb-6">
              Send your Google Business Profile link on WhatsApp or use the form here. We create a dedicated subdomain from your business name (like{' '}
              <span className="font-mono text-sm text-slate-900">yourshop.local-business.co.in</span>) with your hours, address, services, and reviews at ₹0 cost for life.
            </p>

            <div className="mb-8">
              <a
                href={`https://wa.me/${SUPPORT_WHATSAPP_DIGITS}?text=${encodeURIComponent(
                  googleProfileUrl.trim()
                    ? `Hi local-business.co.in, please create my free lifetime website for ${businessName.trim() || 'my business'}. Google Business Profile link: ${googleProfileUrl.trim()}`
                    : 'Hi local-business.co.in, here is my Google Business Profile link for my free lifetime website:'
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 transition-colors whitespace-nowrap"
              >
                <MessageCircle className="h-4 w-4 shrink-0" />
                <span>WhatsApp {SUPPORT_WHATSAPP_DISPLAY}</span>
              </a>
            </div>

            <div className="border-t border-slate-200 pt-6 space-y-3 text-sm text-slate-600">
              <div className="flex items-baseline justify-between gap-4">
                <span>Setup &amp; hosting fee</span>
                <span className="font-mono font-semibold text-slate-900 tabular-nums">₹0 forever</span>
              </div>
              <div className="flex items-baseline justify-between gap-4">
                <span>Credit card or GST required</span>
                <span className="font-mono font-semibold text-slate-900">No</span>
              </div>
              <div className="flex items-baseline justify-between gap-4">
                <span>Direct WhatsApp &amp; Maps links</span>
                <span className="font-mono font-semibold text-slate-900">Included</span>
              </div>
            </div>

            {submissions.length > 0 && (
              <div className="mt-8 border-t border-slate-200 pt-6">
                <p className="text-xs font-semibold text-slate-900 mb-3">
                  Your recent claim requests ({submissions.length})
                </p>
                <div className="space-y-2.5">
                  {submissions.slice(0, 3).map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-3 text-xs text-slate-600"
                    >
                      <span className="font-medium text-slate-900 truncate">
                        {item.businessName}
                      </span>
                      <span className="font-mono text-slate-500 truncate">
                        {item.slug}.local-business.co.in
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-6 sm:p-8">
              {confirmedSlug ? (
                <div className="py-6">
                  <div className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-700 mb-3">
                    <Check className="h-4 w-4" />
                    <span>Lifetime subdomain request confirmed</span>
                  </div>
                  <h3 className="font-display text-2xl font-bold text-slate-900 mb-2">
                    Reserved: {confirmedSlug}.local-business.co.in
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed mb-6 max-w-xl">
                    Your Google Business Profile submission has been logged. You can also paste the same link in the instant builder at the top of this page to inspect, edit, and download your HTML website immediately.
                  </p>
                  <div className="flex flex-wrap items-center gap-3">
                    <a
                      href={`https://wa.me/${SUPPORT_WHATSAPP_DIGITS}?text=${encodeURIComponent(
                        `Hi local-business.co.in, I just reserved ${confirmedSlug}.local-business.co.in. Here is my Google Business Profile link to publish my free lifetime site.`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800 transition-colors"
                    >
                      <MessageCircle className="h-4 w-4" />
                      <span>WhatsApp to {SUPPORT_WHATSAPP_DISPLAY}</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => setConfirmedSlug(null)}
                      className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
                    >
                      <span>Submit another business</span>
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                  <div>
                    <label
                      htmlFor="claim-gbp-url"
                      className="block text-xs font-semibold text-slate-800 mb-1.5"
                    >
                      Google Business Profile or Google Maps Link
                    </label>
                    <input
                      id="claim-gbp-url"
                      type="url"
                      required
                      value={googleProfileUrl}
                      onChange={(e) => setGoogleProfileUrl(e.target.value)}
                      placeholder="https://maps.app.goo.gl/... or https://g.co/kgs/..."
                      className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-700"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="claim-name"
                        className="block text-xs font-semibold text-slate-800 mb-1.5"
                      >
                        Business Name
                      </label>
                      <input
                        id="claim-name"
                        type="text"
                        required
                        value={businessName}
                        onChange={(e) => setBusinessName(e.target.value)}
                        placeholder="e.g., Sharma Hardware & Paints"
                        className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-700"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="claim-city"
                        className="block text-xs font-semibold text-slate-800 mb-1.5"
                      >
                        City
                      </label>
                      <input
                        id="claim-city"
                        type="text"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="e.g., Pune, Bengaluru, Jaipur"
                        className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-700"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="claim-phone"
                        className="block text-xs font-semibold text-slate-800 mb-1.5"
                      >
                        WhatsApp / Mobile Number
                      </label>
                      <input
                        id="claim-phone"
                        type="tel"
                        required
                        value={ownerPhone}
                        onChange={(e) => setOwnerPhone(e.target.value)}
                        placeholder="+91 98765 43210"
                        className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-mono text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-700"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="claim-email"
                        className="block text-xs font-semibold text-slate-800 mb-1.5"
                      >
                        Email Address
                      </label>
                      <input
                        id="claim-email"
                        type="email"
                        required
                        value={ownerEmail}
                        onChange={(e) => setOwnerEmail(e.target.value)}
                        placeholder="owner@yourshop.in"
                        className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-700"
                      />
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-2 border-t border-slate-200">
                    <div className="text-xs text-slate-500 min-w-0">
                      <span>Your free subdomain: </span>
                      <span className="font-mono text-slate-900 break-all">
                        {previewSlug}.local-business.co.in
                      </span>
                    </div>

                    <button
                      type="submit"
                      className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span>Reserve Free Lifetime Site</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>

                  {error && (
                    <p className="text-xs font-medium text-red-600" role="alert">
                      {error}
                    </p>
                  )}
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

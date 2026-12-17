import React, { useState } from 'react';
import {
  Monitor,
  Smartphone,
  Download,
  Maximize2,
  Minimize2,
  SlidersHorizontal,
  Copy,
  Check,
  ExternalLink,
  X,
  Plus,
  Trash2,
  MessageCircle,
} from 'lucide-react';
import type { BusinessSite, SiteTheme } from '../types/site';
import { GeneratedSiteView } from './GeneratedSiteView';
import {
  generateStandaloneHtml,
  getBusinessSubdomainHost,
  getBusinessSubdomainUrl,
} from '../utils/exportHtml';

interface SiteStudioProps {
  site: BusinessSite;
  onUpdateSite: (updated: BusinessSite) => void;
  onClaimSite: (site: BusinessSite, ownerPhone: string, ownerEmail: string) => void;
  onClose?: () => void;
}

const THEMES: Array<{ id: SiteTheme; label: string }> = [
  { id: 'editorial', label: 'Editorial' },
  { id: 'storefront', label: 'Storefront' },
  { id: 'slate', label: 'Modern Slate' },
];

export const SiteStudio: React.FC<SiteStudioProps> = ({
  site,
  onUpdateSite,
  onClaimSite,
  onClose,
}) => {
  const [viewport, setViewport] = useState<'desktop' | 'mobile'>('desktop');
  const [showEditor, setShowEditor] = useState(false);
  const [fullScreen, setFullScreen] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [claimModalOpen, setClaimModalOpen] = useState(false);
  const [ownerPhone, setOwnerPhone] = useState(site.phone || '');
  const [ownerEmail, setOwnerEmail] = useState(site.email || '');
  const [claimError, setClaimError] = useState('');

  const subdomainHost = getBusinessSubdomainHost(site.slug);
  const liveUrl = getBusinessSubdomainUrl(site.slug);

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(liveUrl);
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 2000);
    } catch {
      setCopiedUrl(false);
    }
  };

  const handleDownloadHtml = () => {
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

  const handleSlugChange = (value: string) => {
    const clean = value
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, '-')
      .replace(/-+/g, '-')
      .slice(0, 48);
    onUpdateSite({ ...site, slug: clean || 'my-business' });
  };

  const handleAddService = () => {
    onUpdateSite({
      ...site,
      services: [
        ...site.services,
        { name: 'New Offering', description: 'Short description for customers.', price: '₹500' },
      ],
    });
  };

  const handleRemoveService = (index: number) => {
    onUpdateSite({
      ...site,
      services: site.services.filter((_, idx) => idx !== index),
    });
  };

  const handleClaimSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedPhone = ownerPhone.replace(/[^\d+]/g, '');
    if (cleanedPhone.length < 10) {
      setClaimError('Please enter a valid 10-digit phone or WhatsApp number.');
      return;
    }
    if (!ownerEmail.includes('@') || !ownerEmail.includes('.')) {
      setClaimError('Please enter a valid email address for ownership confirmation.');
      return;
    }
    setClaimError('');
    onClaimSite(site, ownerPhone.trim(), ownerEmail.trim());
    setClaimModalOpen(false);
  };

  if (fullScreen) {
    return (
      <div className="fixed inset-0 z-50 flex flex-col bg-white overflow-hidden">
        <div className="flex items-center justify-between gap-4 border-b border-slate-200 bg-slate-900 px-5 py-3 text-white">
          <div className="flex items-center gap-3 min-w-0">
            <span className="font-mono text-xs text-slate-300 truncate">{liveUrl}</span>
            {site.claimed && (
              <span className="text-xs text-emerald-400 font-medium whitespace-nowrap">
                Claimed
              </span>
            )}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleDownloadHtml}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800 whitespace-nowrap cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Download HTML</span>
            </button>
            <button
              type="button"
              onClick={() => setFullScreen(false)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-slate-900 hover:bg-slate-100 whitespace-nowrap cursor-pointer"
            >
              <Minimize2 className="h-3.5 w-3.5" />
              <span>Exit Preview</span>
            </button>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto">
          <GeneratedSiteView site={site} />
        </div>
      </div>
    );
  }

  return (
    <section
      id="live-studio"
      aria-label="Instant Website Preview Studio"
      className="border-y border-slate-200 bg-slate-50 py-14 sm:py-16"
    >
      <div className="mx-auto max-w-7xl px-6">
        {/* Studio Header & Controls */}
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between mb-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-1">
              <span>Live Instant Preview</span>
              <span aria-hidden="true">·</span>
              <span>{site.category}</span>
              <span aria-hidden="true">·</span>
              <span>{site.claimed ? 'Claimed on local-business.co.in' : 'Ready to claim free for life'}</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              {site.name}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Theme Selector */}
            <div className="inline-flex items-center rounded-lg bg-slate-200/70 p-1">
              {THEMES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => onUpdateSite({ ...site, theme: t.id })}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                    site.theme === t.id
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* Viewport Toggle */}
            <div className="inline-flex items-center rounded-lg bg-slate-200/70 p-1">
              <button
                type="button"
                onClick={() => setViewport('desktop')}
                aria-label="Desktop preview"
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  viewport === 'desktop'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Monitor className="h-3.5 w-3.5" />
                <span>Desktop</span>
              </button>
              <button
                type="button"
                onClick={() => setViewport('mobile')}
                aria-label="Mobile preview"
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  viewport === 'mobile'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Smartphone className="h-3.5 w-3.5" />
                <span>Mobile</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => setShowEditor((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                showEditor
                  ? 'border-slate-900 bg-slate-900 text-white'
                  : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-100'
              }`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>{showEditor ? 'Done Editing' : 'Edit Details'}</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadHtml}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100 whitespace-nowrap transition-colors cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Download HTML</span>
            </button>

            <button
              type="button"
              onClick={() => setFullScreen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100 whitespace-nowrap transition-colors cursor-pointer"
            >
              <Maximize2 className="h-3.5 w-3.5" />
              <span>Full Screen</span>
            </button>

            <button
              type="button"
              onClick={() => setClaimModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800 whitespace-nowrap transition-colors cursor-pointer"
            >
              {site.claimed ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  <span>Site Claimed</span>
                </>
              ) : (
                <span>Claim Free Lifetime Site</span>
              )}
            </button>

            {onClose && (
              <button
                type="button"
                onClick={onClose}
                aria-label="Close studio"
                className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* Claim Inline Panel */}
        {claimModalOpen && (
          <div className="mb-6 rounded-xl border border-slate-200 bg-white p-6">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <h3 className="font-display text-lg font-bold text-slate-900">
                  Claim {subdomainHost} free for life
                </h3>
                <p className="text-sm text-slate-600 mt-1">
                  Zero hosting fees, zero renewal bills. Confirm below or{' '}
                  <a
                    href={`https://wa.me/91910054776?text=${encodeURIComponent(
                      `Hi local-business.co.in, please publish my free lifetime site at ${liveUrl}. Google Business Profile link: ${site.googleProfileUrl}`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-emerald-700 hover:underline"
                  >
                    <MessageCircle className="h-3.5 w-3.5 inline" />
                    <span>WhatsApp your Google Business link to +91910054776</span>
                  </a>
                  .
                </p>
              </div>
              <button
                type="button"
                onClick={() => setClaimModalOpen(false)}
                className="p-1.5 text-slate-500 hover:text-slate-900 cursor-pointer"
                aria-label="Close claim dialog"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleClaimSubmit} className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Business subdomain
                </label>
                <input
                  type="text"
                  value={site.slug}
                  onChange={(e) => handleSlugChange(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-700"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Owner WhatsApp / Phone
                </label>
                <input
                  type="tel"
                  required
                  value={ownerPhone}
                  onChange={(e) => setOwnerPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-700"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Owner Email
                </label>
                <input
                  type="email"
                  required
                  value={ownerEmail}
                  onChange={(e) => setOwnerEmail(e.target.value)}
                  placeholder="owner@business.in"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-700"
                />
              </div>
              <div className="flex items-end">
                <button
                  type="submit"
                  className="w-full rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800 transition-colors cursor-pointer"
                >
                  Confirm &amp; Publish Free
                </button>
              </div>
            </form>
            {claimError && (
              <p className="mt-3 text-xs font-medium text-red-600" role="alert">
                {claimError}
              </p>
            )}
          </div>
        )}

        {/* Workspace Grid: Optional Editor + Live Preview Browser */}
        <div className={`grid gap-6 ${showEditor ? 'grid-cols-1 lg:grid-cols-12' : 'grid-cols-1'}`}>
          {showEditor && (
            <aside className="lg:col-span-4 rounded-xl border border-slate-200 bg-white p-5 space-y-5 max-h-[760px] overflow-y-auto">
              <div>
                <h3 className="font-display text-base font-bold text-slate-900 mb-1">
                  Customize Website Content
                </h3>
                <p className="text-xs text-slate-500">
                  Changes appear immediately in the live preview.
                </p>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Business Name
                  </label>
                  <input
                    type="text"
                    value={site.name}
                    onChange={(e) => onUpdateSite({ ...site, name: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-700"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Business Subdomain (….local-business.co.in)
                  </label>
                  <input
                    type="text"
                    value={site.slug}
                    onChange={(e) => handleSlugChange(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-700"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Headline Tagline
                  </label>
                  <textarea
                    rows={2}
                    value={site.tagline}
                    onChange={(e) => onUpdateSite({ ...site, tagline: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-700"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    About Description
                  </label>
                  <textarea
                    rows={3}
                    value={site.description}
                    onChange={(e) => onUpdateSite({ ...site, description: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-700"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Phone</label>
                    <input
                      type="text"
                      value={site.phone}
                      onChange={(e) => onUpdateSite({ ...site, phone: e.target.value })}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-700"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      WhatsApp Digits
                    </label>
                    <input
                      type="text"
                      value={site.whatsapp}
                      onChange={(e) =>
                        onUpdateSite({
                          ...site,
                          whatsapp: e.target.value.replace(/[^\d]/g, ''),
                        })
                      }
                      placeholder="919876543210"
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-700"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Street Address
                  </label>
                  <input
                    type="text"
                    value={site.address}
                    onChange={(e) => onUpdateSite({ ...site, address: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-700"
                  />
                </div>
              </div>

              {/* Services Editor */}
              <div className="pt-4 border-t border-slate-200">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-xs font-semibold text-slate-900">
                    Services &amp; Menu ({site.services.length})
                  </h4>
                  <button
                    type="button"
                    onClick={handleAddService}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:text-blue-800 cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add Item</span>
                  </button>
                </div>

                <div className="space-y-3">
                  {site.services.map((srv, idx) => (
                    <div key={idx} className="rounded-lg border border-slate-200 p-3 space-y-2">
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={srv.name}
                          onChange={(e) => {
                            const next = [...site.services];
                            next[idx] = { ...srv, name: e.target.value };
                            onUpdateSite({ ...site, services: next });
                          }}
                          className="flex-1 rounded border border-slate-200 px-2 py-1 text-xs font-medium"
                        />
                        <input
                          type="text"
                          value={srv.price || ''}
                          placeholder="₹"
                          onChange={(e) => {
                            const next = [...site.services];
                            next[idx] = { ...srv, price: e.target.value };
                            onUpdateSite({ ...site, services: next });
                          }}
                          className="w-20 rounded border border-slate-200 px-2 py-1 text-xs font-mono"
                        />
                        <button
                          type="button"
                          onClick={() => handleRemoveService(idx)}
                          aria-label="Remove item"
                          className="text-slate-400 hover:text-red-600 p-1 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <input
                        type="text"
                        value={srv.description}
                        onChange={(e) => {
                          const next = [...site.services];
                          next[idx] = { ...srv, description: e.target.value };
                          onUpdateSite({ ...site, services: next });
                        }}
                        className="w-full rounded border border-slate-200 px-2 py-1 text-xs text-slate-600"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </aside>
          )}

          {/* Browser Frame */}
          <div className={showEditor ? 'lg:col-span-8' : 'w-full'}>
            <div
              className={`mx-auto rounded-xl border border-slate-200 bg-white overflow-hidden transition-all duration-200 ${
                viewport === 'mobile' ? 'max-w-[400px]' : 'w-full'
              }`}
            >
              {/* Browser Address Bar */}
              <div className="flex items-center justify-between gap-3 border-b border-slate-200 bg-slate-100/80 px-4 py-2.5">
                <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
                  <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
                  <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
                  <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
                </div>

                <div className="flex-1 min-w-0 flex items-center justify-center">
                  <div className="max-w-md w-full rounded-md border border-slate-200 bg-white px-3 py-1 text-center font-mono text-xs text-slate-600 truncate">
                    {liveUrl}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleCopyUrl}
                  className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {copiedUrl ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-700" />
                      <span className="text-emerald-700">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy URL</span>
                    </>
                  )}
                </button>
              </div>

              {/* Rendered Business Site */}
              <div className="max-h-[700px] overflow-y-auto">
                <GeneratedSiteView site={site} compactMobile={viewport === 'mobile'} />
              </div>
            </div>

            {/* Grounded Sources Attribution (shown when generated from Google Search) */}
            {site.sources && site.sources.length > 0 && (
              <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-500">
                <span className="font-medium text-slate-700">Profile data grounded from:</span>
                {site.sources.map((source, idx) => (
                  <a
                    key={idx}
                    href={source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-blue-700 hover:underline max-w-[260px] truncate"
                  >
                    <span className="truncate">{source.title || source.url}</span>
                    <ExternalLink className="h-3 w-3 shrink-0" />
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

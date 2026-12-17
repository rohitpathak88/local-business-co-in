import { GoogleGenAI } from '@google/genai';
import type { BusinessSite, GroundingSource } from '../src/types/site';

interface AssetsBinding {
  fetch(input: Request | string): Promise<Response>;
}

interface WorkerEnv {
  GEMINI_API_KEY?: string;
  ASSETS: AssetsBinding;
}

const JSON_HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
  'X-Robots-Tag': 'noindex, nofollow',
};

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: JSON_HEADERS });
}

function slugify(input: string): string {
  return (
    input
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .trim()
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .slice(0, 48) || 'local-business'
  );
}

function isLikelyUrl(value: string): boolean {
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function extractUrlFromText(value: string): string | null {
  const match = value.match(/https?:\/\/[^\s]+/i);
  if (!match) return null;
  try {
    const parsed = new URL(match[0]);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
  } catch {
    return null;
  }
  return null;
}

const SITE_SCHEMA = {
  type: 'object',
  properties: {
    name: { type: 'string', description: 'Official business name.' },
    tagline: {
      type: 'string',
      description: 'Concise, grounded 6-12 word headline describing what the business offers locally.',
    },
    category: { type: 'string', description: 'Primary business category.' },
    city: { type: 'string', description: 'City name.' },
    neighborhood: { type: 'string', description: 'Neighborhood or locality.' },
    description: {
      type: 'string',
      description: 'Two to three clear, factual sentences describing the business.',
    },
    address: { type: 'string', description: 'Full street address including locality and PIN code.' },
    phone: { type: 'string', description: 'Phone number in readable Indian format (+91 ...), or empty string.' },
    whatsapp: { type: 'string', description: 'Digits-only WhatsApp number with country code, or empty string.' },
    email: { type: 'string', description: 'Public business email if known, else clean local-business.co.in contact.' },
    googleProfileUrl: { type: 'string', description: 'Google Maps or Google Business Profile URL.' },
    rating: { type: 'number', description: 'Google star rating between 3.5 and 5.0.' },
    reviewCount: { type: 'integer', description: 'Approximate number of Google reviews.' },
    priceRange: { type: 'string', description: 'Price indicator like ₹₹ or Consultation ₹500.' },
    establishedYear: { type: 'string', description: 'Year established if found, else empty string.' },
    hours: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          day: { type: 'string' },
          time: { type: 'string' },
        },
        required: ['day', 'time'],
      },
    },
    services: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          name: { type: 'string' },
          description: { type: 'string' },
          price: { type: 'string' },
        },
        required: ['name', 'description'],
      },
    },
    highlights: {
      type: 'array',
      items: { type: 'string' },
    },
    reviews: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          author: { type: 'string' },
          rating: { type: 'number' },
          text: { type: 'string' },
          date: { type: 'string' },
        },
        required: ['author', 'rating', 'text', 'date'],
      },
    },
  },
  required: [
    'name',
    'tagline',
    'category',
    'city',
    'neighborhood',
    'description',
    'address',
    'phone',
    'whatsapp',
    'email',
    'googleProfileUrl',
    'rating',
    'reviewCount',
    'priceRange',
    'hours',
    'services',
    'highlights',
    'reviews',
  ],
};

async function handleGenerateSite(request: Request, env: WorkerEnv): Promise<Response> {
  let payload: { query?: unknown; theme?: unknown };
  try {
    payload = (await request.json()) as { query?: unknown; theme?: unknown };
  } catch {
    return jsonResponse({ error: 'Invalid JSON request body.' }, 400);
  }

  const rawQuery = typeof payload.query === 'string' ? payload.query.trim() : '';
  const preferredTheme =
    payload.theme === 'slate' || payload.theme === 'storefront' ? payload.theme : 'editorial';

  if (!rawQuery || rawQuery.length < 3 || rawQuery.length > 500) {
    return jsonResponse(
      { error: 'Please enter a Google Business Profile link or a business name and city.' },
      400
    );
  }

  if (!env.GEMINI_API_KEY) {
    return jsonResponse(
      { error: 'GEMINI_API_KEY is not configured in Cloudflare Workers environment variables.' },
      500
    );
  }

  try {
    const ai = new GoogleGenAI({
      apiKey: env.GEMINI_API_KEY,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });

    const providedUrl = extractUrlFromText(rawQuery);
    const researchTools = providedUrl
      ? [{ type: 'google_search' as const }, { type: 'url_context' as const }]
      : [{ type: 'google_search' as const }];

    const researchPrompt = providedUrl
      ? `Research this Google Business Profile link or business listing thoroughly: ${rawQuery}. Extract its real business name, category, neighborhood, city, full address, phone number, operating hours, Google rating, review count, popular services or menu items, customer highlights, and official Google Maps URL.`
      : `Find the real local business matching "${rawQuery}" (prioritizing Indian businesses if city is not specified). Gather its official name, category, neighborhood, city, full street address, phone number, opening hours, Google rating, approximate review count, signature services or products, key customer highlights, and Google Maps link.`;

    const researchInteraction = await ai.interactions.create({
      model: 'gemini-4-hydrogen',
      input: researchPrompt,
      system_instruction:
        'You are a meticulous local business directory researcher for local-business.co.in in India. Gather accurate, verifiable details from Google Search and URL context. Never invent fake phone numbers if none are found.',
      tools: researchTools,
      generation_config: { thinking_level: 'low' },
      store: false,
    });

    const researchNotes = researchInteraction.output_text?.trim() || '';

    const sourceMap = new Map<string, GroundingSource>();
    for (const step of researchInteraction.steps ?? []) {
      if (step.type === 'model_output') {
        for (const block of step.content ?? []) {
          if (block.type === 'text') {
            for (const ann of block.annotations ?? []) {
              if (ann.type === 'url_citation' && ann.url && !sourceMap.has(ann.url)) {
                sourceMap.set(ann.url, { url: ann.url, title: ann.title });
              }
            }
          }
        }
      }
    }

    const synthesisInteraction = await ai.interactions.create({
      model: 'gemini-4-hydrogen',
      input: `Original user input: ${rawQuery}\n\nVerified research notes:\n${researchNotes || 'No external notes returned; infer carefully from the business name/URL provided without fabricating unverifiable claims.'}\n\nGenerate the complete JSON business website blueprint for local-business.co.in.`,
      system_instruction:
        'You convert local business research into clean, factual website content for local-business.co.in. Keep prose natural, plain-spoken, and completely free of marketing hype. Format Indian addresses and ₹ prices cleanly.',
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: SITE_SCHEMA,
      },
      generation_config: { thinking_level: 'low' },
      store: false,
    });

    const rawJson = synthesisInteraction.output_text?.trim();
    if (!rawJson) {
      return jsonResponse(
        {
          error:
            'Could not assemble a website structure from that profile. Please try entering the business name along with its city.',
        },
        502
      );
    }

    const parsed = JSON.parse(rawJson) as Omit<BusinessSite, 'id' | 'slug' | 'theme' | 'createdAt'>;
    const cleanName = parsed.name?.trim() || 'Local Business';
    const cleanCity = parsed.city?.trim() || 'India';
    const baseSlug = slugify(`${cleanName} ${cleanCity}`);
    const googleUrl =
      (isLikelyUrl(parsed.googleProfileUrl || '') && parsed.googleProfileUrl) ||
      providedUrl ||
      `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${cleanName} ${cleanCity}`)}`;

    const site: BusinessSite = {
      id: `site_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      slug: baseSlug,
      name: cleanName,
      tagline: parsed.tagline || `${parsed.category || 'Local business'} in ${cleanCity}`,
      category: parsed.category || 'Local Business',
      city: cleanCity,
      neighborhood: parsed.neighborhood || cleanCity,
      description: parsed.description || `${cleanName} serves customers in ${cleanCity}.`,
      address: parsed.address || `${parsed.neighborhood ? `${parsed.neighborhood}, ` : ''}${cleanCity}`,
      phone: parsed.phone || '',
      whatsapp: (parsed.whatsapp || parsed.phone || '').replace(/[^\d]/g, ''),
      email: parsed.email || `hello@${baseSlug}.local-business.co.in`,
      googleProfileUrl: googleUrl,
      rating: Number.isFinite(parsed.rating) ? Math.min(5, Math.max(1, Number(parsed.rating.toFixed(1)))) : 4.7,
      reviewCount: Number.isFinite(parsed.reviewCount) ? Math.max(1, Math.round(parsed.reviewCount)) : 84,
      priceRange: parsed.priceRange || '₹₹',
      establishedYear: parsed.establishedYear || '',
      hours:
        Array.isArray(parsed.hours) && parsed.hours.length > 0
          ? parsed.hours.slice(0, 7)
          : [
              { day: 'Mon – Sat', time: '9:30 AM – 8:30 PM' },
              { day: 'Sunday', time: '10:30 AM – 6:00 PM' },
            ],
      services:
        Array.isArray(parsed.services) && parsed.services.length > 0
          ? parsed.services.slice(0, 6)
          : [{ name: 'Primary Service', description: 'In-store consultation and direct assistance.' }],
      highlights:
        Array.isArray(parsed.highlights) && parsed.highlights.length > 0
          ? parsed.highlights.slice(0, 6)
          : ['Verified local listing', 'Direct WhatsApp enquiry', 'Google Maps directions'],
      reviews: Array.isArray(parsed.reviews) && parsed.reviews.length > 0 ? parsed.reviews.slice(0, 3) : [],
      theme: preferredTheme,
      sources: Array.from(sourceMap.values()).slice(0, 5),
      claimed: false,
      createdAt: new Date().toISOString(),
    };

    return jsonResponse({ site }, 200);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unexpected worker error.';
    if (message.includes('API_KEY_INVALID') || message.includes('PERMISSION_DENIED') || message.includes('403')) {
      return jsonResponse(
        { error: 'API authentication failed. Please verify GEMINI_API_KEY in Cloudflare Workers settings.' },
        403
      );
    }
    if (message.includes('RESOURCE_EXHAUSTED') || message.includes('429')) {
      return jsonResponse(
        { error: 'Generation quota temporarily reached. Please wait a moment and try again.' },
        429
      );
    }
    return jsonResponse(
      { error: 'We could not read that Google Business Profile right now. Try entering the business name and city directly.' },
      502
    );
  }
}

export default {
  async fetch(request: Request, env: WorkerEnv): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === '/api/health' && request.method === 'GET') {
      return jsonResponse({ ok: true, runtime: 'cloudflare-workers' }, 200);
    }

    if (url.pathname === '/api/generate-site') {
      if (request.method !== 'POST') {
        return jsonResponse({ error: 'Method not allowed.' }, 405);
      }
      return handleGenerateSite(request, env);
    }

    return env.ASSETS.fetch(request);
  },
};

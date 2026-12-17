import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import type { BusinessSite, GroundingSource } from './src/types/site.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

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
    category: { type: 'string', description: 'Primary business category (e.g., Specialty Coffee & Bakery, Dental Clinic, Bespoke Tailoring).' },
    city: { type: 'string', description: 'City name (e.g., Bengaluru, Mumbai, Pune, Jaipur).' },
    neighborhood: { type: 'string', description: 'Neighborhood or locality (e.g., Indiranagar, Bandra West).' },
    description: {
      type: 'string',
      description: 'Two to three clear, factual sentences describing the business, specialties, and local presence.',
    },
    address: { type: 'string', description: 'Full street address including locality, city, and PIN code if found.' },
    phone: { type: 'string', description: 'Phone number in readable Indian format (+91 ...), or empty string if unavailable.' },
    whatsapp: { type: 'string', description: 'Digits-only WhatsApp number with country code (e.g., 919876543210) if a phone is found, else empty string.' },
    email: { type: 'string', description: 'Public business email if known, otherwise a clean placeholder like hello@<slug>.local-business.co.in.' },
    googleProfileUrl: { type: 'string', description: 'Google Maps or Google Business Profile URL if known or provided.' },
    rating: { type: 'number', description: 'Google star rating between 3.5 and 5.0.' },
    reviewCount: { type: 'integer', description: 'Approximate number of Google reviews.' },
    priceRange: { type: 'string', description: 'Price indicator like ₹₹, Consultation ₹500, or Moderate.' },
    establishedYear: { type: 'string', description: 'Year established if found (e.g., 2018), otherwise empty string.' },
    hours: {
      type: 'array',
      description: 'Operating hours grouped cleanly (2 to 4 rows, e.g. Mon – Fri, Saturday, Sunday).',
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
      description: '4 to 6 key services, menu items, or offerings relevant to this business.',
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
      description: '4 concise practical facts customers care about (e.g., Wheel-chair accessible entrance, Same-day appointments, Walk-ins welcome, Free parking).',
      items: { type: 'string' },
    },
    reviews: {
      type: 'array',
      description: '3 realistic customer review summaries grounded in public feedback or typical customer highlights for this venue.',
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

async function startServer() {
  const app = express();
  app.set('trust proxy', true);
  app.disable('x-powered-by');
  app.use(express.json({ limit: '1mb' }));

  // Cloudflare-friendly security & caching headers
  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');

    if (req.path.startsWith('/api/')) {
      res.setHeader('Cache-Control', 'no-store');
      res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    } else if (req.path.startsWith('/assets/') || req.path.startsWith('/src/assets/')) {
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    }
    next();
  });

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.post('/api/generate-site', async (req, res) => {
    const rawQuery = typeof req.body?.query === 'string' ? req.body.query.trim() : '';
    const preferredTheme =
      req.body?.theme === 'slate' || req.body?.theme === 'storefront' ? req.body.theme : 'editorial';

    if (!rawQuery || rawQuery.length < 3 || rawQuery.length > 500) {
      res.status(400).json({
        error: 'Please enter a Google Business Profile link or a business name and city.',
      });
      return;
    }

    if (!process.env.GEMINI_API_KEY) {
      res.status(500).json({
        error: 'Gemini API key is not configured on the server. Please configure GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }

    try {
      const providedUrl = extractUrlFromText(rawQuery);
      const researchTools = providedUrl
        ? [{ type: 'google_search' as const }, { type: 'url_context' as const }]
        : [{ type: 'google_search' as const }];

      // Step 1: Grounded research using Google Search (and URL Context when a link is supplied)
      const researchPrompt = providedUrl
        ? `Research this Google Business Profile link or business listing thoroughly: ${rawQuery}. Extract its real business name, category, neighborhood, city, full address, phone number, operating hours, Google rating, review count, popular services or menu items, customer highlights, and official Google Maps URL. Note any details clearly.`
        : `Find the real local business matching "${rawQuery}" (prioritizing Indian businesses if city is not specified). Gather its official name, category, neighborhood, city, full street address, phone number, opening hours, Google rating, approximate review count, signature services or products, key customer highlights, and Google Maps link.`;

      const researchInteraction = await ai.interactions.create({
        model: 'gemini-4-hydrogen',
        input: researchPrompt,
        system_instruction:
          'You are a meticulous local business directory researcher for local-business.co.in in India. Gather accurate, verifiable details from Google Search and URL context. Never invent fake phone numbers if none are found—explicitly note when a field is unavailable.',
        tools: researchTools,
        generation_config: { thinking_level: 'low' },
        store: false,
      });

      const researchNotes = researchInteraction.output_text?.trim() || '';

      // Extract grounded web citations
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

      // Step 2: Synthesize grounded profile into strict JSON website schema
      const synthesisInteraction = await ai.interactions.create({
        model: 'gemini-4-hydrogen',
        input: `Original user input: ${rawQuery}\n\nVerified research notes:\n${researchNotes || 'No external notes returned; infer carefully from the business name/URL provided without fabricating unverifiable claims.'}\n\nGenerate the complete JSON business website blueprint for local-business.co.in.`,
        system_instruction:
          'You convert local business research into clean, factual website content for local-business.co.in. Keep prose natural, plain-spoken, and completely free of marketing hype or buzzwords. Format Indian addresses and ₹ prices cleanly. Ensure 4–6 concrete services/offerings and 3 realistic customer review excerpts reflecting actual strengths of the business.',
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
        res.status(502).json({
          error: 'Could not assemble a website structure from that profile. Please try pasting the business name along with its city.',
        });
        return;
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
        hours: Array.isArray(parsed.hours) && parsed.hours.length > 0
          ? parsed.hours.slice(0, 7)
          : [
              { day: 'Mon – Sat', time: '9:30 AM – 8:30 PM' },
              { day: 'Sunday', time: '10:30 AM – 6:00 PM' },
            ],
        services: Array.isArray(parsed.services) && parsed.services.length > 0
          ? parsed.services.slice(0, 6)
          : [
              { name: 'Primary Service', description: 'In-store consultation and direct assistance.' },
            ],
        highlights: Array.isArray(parsed.highlights) && parsed.highlights.length > 0
          ? parsed.highlights.slice(0, 6)
          : ['Verified local listing', 'Direct WhatsApp enquiry', 'Google Maps directions'],
        reviews: Array.isArray(parsed.reviews) && parsed.reviews.length > 0
          ? parsed.reviews.slice(0, 3)
          : [],
        theme: preferredTheme,
        sources: Array.from(sourceMap.values()).slice(0, 5),
        claimed: false,
        createdAt: new Date().toISOString(),
      };

      res.json({ site });
    } catch (err: unknown) {
      console.error('Error generating instant website:', err);
      const message =
        err instanceof Error ? err.message : 'Unexpected server error while reading the business profile.';

      if (message.includes('API_KEY_INVALID') || message.includes('PERMISSION_DENIED') || message.includes('403')) {
        res.status(403).json({
          error: 'API authentication failed. Please verify your Gemini API key in Settings > Secrets.',
        });
        return;
      }
      if (message.includes('RESOURCE_EXHAUSTED') || message.includes('429')) {
        res.status(429).json({
          error: 'Generation quota temporarily reached. Please wait a moment and try again.',
        });
        return;
      }

      res.status(502).json({
        error: 'We could not read that Google Business Profile right now. Try entering the business name and city directly.',
      });
    }
  });

  if (isProduction) {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`local-business.co.in running on http://0.0.0.0:${PORT}`);
  });
}

startServer();

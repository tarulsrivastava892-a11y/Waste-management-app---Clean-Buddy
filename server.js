import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';

app.disable('x-powered-by');
app.set('trust proxy', 1);

const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const VALID_BIN_COLORS = new Set(['green', 'blue', 'black', 'yellow', 'red']);
const MAX_IMAGE_BYTES = 3 * 1024 * 1024;
const PUBLIC_FILES = new Set(['/index.html', '/styles.css', '/app.js', '/i18n.js', '/config.js', '/firebase-applet-config.json']);

const SCAN_RATE_WINDOW_MS = 60_000;
const SCAN_RATE_MAX = 20;
const scanHitsByIp = new Map();

function isRateLimited(ip) {
  const now = Date.now();
  const prev = (scanHitsByIp.get(ip) || []).filter((ts) => now - ts < SCAN_RATE_WINDOW_MS);
  if (prev.length >= SCAN_RATE_MAX) {
    scanHitsByIp.set(ip, prev);
    return true;
  }
  prev.push(now);
  scanHitsByIp.set(ip, prev);
  if (scanHitsByIp.size > 500) {
    for (const [key, list] of scanHitsByIp.entries()) {
      const fresh = list.filter((ts) => now - ts < SCAN_RATE_WINDOW_MS);
      if (!fresh.length) scanHitsByIp.delete(key);
      else scanHitsByIp.set(key, fresh);
    }
  }
  return false;
}

const BIN_META = {
  green: { en: 'Green Bin · Wet / Organic Waste', hi: 'हरा डस्टबिन · गीला / जैविक कचरा' },
  blue: { en: 'Blue Bin · Dry / Recyclable Waste', hi: 'नीला डस्टबिन · सूखा / रीसायकल कचरा' },
  black: { en: 'Black Bin · General / Non-Recyclable Waste', hi: 'काला डस्टबिन · सामान्य / गैर-रीसायकल कचरा' },
  yellow: { en: 'Yellow Bin · Sanitary / Biomedical Waste', hi: 'पीला डस्टबिन · सैनिटरी / बायोमेडिकल कचरा' },
  red: { en: 'Red Bin · Hazardous / E-Waste / Special Care', hi: 'लाल डस्टबिन · खतरनाक / ई-कचरा / विशेष निपटान' }
};

const WASTE_RESPONSE_SCHEMA = {
  type: 'object',
  properties: {
    isWasteOrItem: {
      type: 'boolean',
      description: 'True if the photo clearly shows a disposable item, packaging, object, or waste material.'
    },
    itemName: {
      type: 'string',
      description: 'Specific, accurate name of the primary item visible (e.g., Banana peel, Crushed PET water bottle, Chip packet wrapper, Used surgical mask, AA alkaline battery).'
    },
    material: {
      type: 'string',
      description: 'Main material(s) (e.g., Organic food matter, Clear PET plastic, Multi-layer metallized plastic, Corrugated cardboard, Lithium/alkaline battery, Glass).'
    },
    binColor: {
      type: 'string',
      enum: ['green', 'blue', 'black', 'yellow', 'red'],
      description: 'Exact color-coded bin: green=wet/organic/compostable, blue=clean dry recyclables, black=general non-recyclable/soiled wrappers/ceramics/styrofoam, yellow=sanitary/biomedical/infectious waste, red=hazardous/chemicals/batteries/e-waste/sharps.'
    },
    confidence: {
      type: 'number',
      description: 'Confidence score from 0.0 to 1.0.'
    },
    guidance: {
      type: 'string',
      description: '1-2 concise practical sentences explaining why this bin is correct and how to dispose of it properly.'
    },
    prepTip: {
      type: 'string',
      description: 'Short preparation step (e.g., Empty and rinse dry before recycling, Drain liquid first, Wrap securely before disposal).'
    }
  },
  required: ['isWasteOrItem', 'itemName', 'material', 'binColor', 'confidence', 'guidance', 'prepTip']
};

function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || !apiKey.trim()) return null;
  return new GoogleGenAI({
    apiKey: apiKey.trim(),
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } }
  });
}

function buildSystemInstruction(lang) {
  const languageRule = lang === 'hi'
    ? 'Write itemName, material, guidance, and prepTip in clear, natural Hindi (Devanagari script). Keep binColor strictly as one of the English enum values: green, blue, black, yellow, red.'
    : 'Write itemName, material, guidance, and prepTip in clear, concise English. Keep binColor strictly as one of the English enum values: green, blue, black, yellow, red.';

  return [
    'You are an expert waste segregation and recycling classifier.',
    'Identify the PRIMARY waste item or object in the center/foreground of the photo accurately.',
    'Classify it strictly into one of these 5 color-coded bins:',
    '- green (Wet / Organic / Biodegradable): food scraps, fruit/vegetable peels, cooked leftovers, tea leaves, coffee grounds, flowers, leaves, grass, compostable yard waste, eggshells.',
    '- blue (Dry / Recyclable): clean dry paper, cardboard, newspapers, magazines, rigid plastic bottles/containers (PET/HDPE), metal/aluminum cans, tin cans, glass bottles/jars, clean cartons.',
    '- black (General / Non-Recyclable Residual): multi-layer plastic chip packets/wrappers, greasy/food-soiled paper plates or pizza boxes, styrofoam/thermocol, broken ceramic/porcelain, dust/sweepings, laminated paper cups, cigarette butts, non-recyclable mixed trash.',
    '- yellow (Sanitary / Biomedical / Infectious): used tissues/napkins with bodily fluids, sanitary pads, diapers, cotton swabs, bandages, gauze, face masks, disposable gloves, expired/unused medicines, blood/body-fluid contaminated items.',
    '- red (Hazardous / E-Waste / Toxic / Sharp): batteries, mobile phones/chargers/cables/circuit boards/electronics, paint/varnish cans, chemical cleaners, pesticides, aerosol spray cans, motor oil, fluorescent tubes/CFLs/LED bulbs, syringes/needles, sharp contaminated plastics.',
    'Be careful with tricky real-world cases:',
    '- Clean dry cardboard box -> blue. Heavily oil-soaked pizza box bottom -> black.',
    '- Rigid plastic water/soda bottle -> blue. Crinkly foil snack/chip wrapper or sachet -> black.',
    '- Used paper napkin/tissue or disposable mask/diaper -> yellow.',
    '- Battery, power bank, bulb, chemical bottle -> red.',
    '- Fruit peel, cooked food, tea bag contents -> green.',
    '- If the image is blurry, pitch dark, or has no clear object, set isWasteOrItem to false and lower confidence.',
    languageRule
  ].join('\n');
}

function parseAiJson(rawText) {
  const cleaned = String(rawText || '').trim();
  if (!cleaned) return null;
  try {
    return JSON.parse(cleaned);
  } catch {
    const start = cleaned.indexOf('{');
    const end = cleaned.lastIndexOf('}');
    if (start >= 0 && end > start) {
      return JSON.parse(cleaned.slice(start, end + 1));
    }
    return null;
  }
}

app.post('/api/scan-waste', express.json({ limit: '4mb' }), async (req, res) => {
  try {
    if (isRateLimited(req.ip || 'unknown')) {
      res.status(429).json({ error: 'Too many scan requests. Please wait a moment and try again.' });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'AI scanning service is not configured yet. Please add GEMINI_API_KEY in Settings > Secrets and restart.'
      });
      return;
    }

    const rawImage = typeof req.body?.imageBase64 === 'string' ? req.body.imageBase64.trim() : '';
    const rawMime = typeof req.body?.mimeType === 'string' ? req.body.mimeType.trim().toLowerCase() : 'image/jpeg';
    const lang = req.body?.lang === 'hi' ? 'hi' : 'en';

    if (!rawImage) {
      res.status(400).json({ error: 'No image data provided.' });
      return;
    }

    let mimeType = rawMime;
    let base64Data = rawImage;
    const dataUrlMatch = rawImage.match(/^data:(image\/(?:jpeg|png|webp));base64,(.+)$/i);
    if (dataUrlMatch) {
      mimeType = dataUrlMatch[1].toLowerCase();
      base64Data = dataUrlMatch[2];
    } else {
      base64Data = rawImage.replace(/\s+/g, '');
    }

    if (!ALLOWED_MIME_TYPES.has(mimeType)) {
      res.status(400).json({ error: 'Unsupported image format. Please use JPEG, PNG, or WebP.' });
      return;
    }

    if (!/^[A-Za-z0-9+/=]+$/.test(base64Data)) {
      res.status(400).json({ error: 'Invalid image encoding.' });
      return;
    }

    const approxBytes = Buffer.byteLength(base64Data, 'base64');
    if (approxBytes < 100 || approxBytes > MAX_IMAGE_BYTES) {
      res.status(400).json({ error: 'Image size must be under 3 MB.' });
      return;
    }

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      system_instruction: buildSystemInstruction(lang),
      input: [
        {
          type: 'image',
          mime_type: mimeType,
          data: base64Data
        },
        {
          type: 'text',
          text: lang === 'hi'
            ? 'इस छवि में मुख्य कचरे या वस्तु की सही पहचान करें और सबसे उपयुक्त रंगीन डस्टबिन (green, blue, black, yellow, red) चुनें।'
            : 'Accurately identify the main waste item or object in this image and assign the most appropriate color-coded bin (green, blue, black, yellow, or red).'
        }
      ],
      generation_config: { thinking_level: 'low' },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: WASTE_RESPONSE_SCHEMA
      },
      store: false
    });

    const parsed = parseAiJson(interaction.output_text);
    if (!parsed || typeof parsed !== 'object') {
      res.status(502).json({ error: 'Could not read AI classification result. Please try again.' });
      return;
    }

    const binColor = VALID_BIN_COLORS.has(String(parsed.binColor || '').toLowerCase())
      ? String(parsed.binColor).toLowerCase()
      : 'black';
    const rawConf = Number(parsed.confidence);
    const confidence = Number.isFinite(rawConf) ? Math.min(1, Math.max(0, rawConf)) : 0;

    res.json({
      isWasteOrItem: Boolean(parsed.isWasteOrItem),
      itemName: String(parsed.itemName || '').trim().slice(0, 120) || (lang === 'hi' ? 'अज्ञात वस्तु' : 'Unknown item'),
      material: String(parsed.material || '').trim().slice(0, 120),
      binColor,
      binLabel: BIN_META[binColor][lang],
      confidence,
      guidance: String(parsed.guidance || '').trim().slice(0, 400),
      prepTip: String(parsed.prepTip || '').trim().slice(0, 220)
    });
  } catch (error) {
    const status = Number(error?.status) || 500;
    const message = error instanceof Error ? error.message : String(error);
    console.error('Waste scan API error:', status, message);

    if (status === 401 || status === 403 || /API_KEY_INVALID|PERMISSION_DENIED/i.test(message)) {
      res.status(403).json({
        error: 'Gemini API key is missing or invalid. Check your key in Settings > Secrets.'
      });
      return;
    }
    if (status === 429 || /RESOURCE_EXHAUSTED/i.test(message)) {
      res.status(429).json({
        error: 'AI scan quota reached. Please wait a minute or check your API plan in Settings > Secrets.'
      });
      return;
    }
    res.status(500).json({ error: 'Could not analyze the image right now. Please try again or pick the item manually.' });
  }
});

const GEO_RATE_MAX = 20;
const geoHitsByIp = new Map();
const geocodeCache = new Map();
let lastNominatimCallMs = 0;

function isGeoRateLimited(ip) {
  const now = Date.now();
  const prev = (geoHitsByIp.get(ip) || []).filter((ts) => now - ts < SCAN_RATE_WINDOW_MS);
  if (prev.length >= GEO_RATE_MAX) {
    geoHitsByIp.set(ip, prev);
    return true;
  }
  prev.push(now);
  geoHitsByIp.set(ip, prev);
  if (geoHitsByIp.size > 500) {
    for (const [key, list] of geoHitsByIp.entries()) {
      const fresh = list.filter((ts) => now - ts < SCAN_RATE_WINDOW_MS);
      if (!fresh.length) geoHitsByIp.delete(key);
      else geoHitsByIp.set(key, fresh);
    }
  }
  return false;
}

async function politeNominatimFetch(url) {
  const elapsed = Date.now() - lastNominatimCallMs;
  if (elapsed < 1100) {
    await new Promise((resolve) => setTimeout(resolve, 1100 - elapsed));
  }
  lastNominatimCallMs = Date.now();
  return fetch(url, {
    headers: {
      'User-Agent': 'CleanBuddyApp/1.0 (hello@cleanbuddy.org)',
      Accept: 'application/json'
    }
  });
}

// 100% free OpenStreetMap Nominatim geocoding proxy (no API key or billing required)
app.get('/api/geocode', async (req, res) => {
  try {
    if (isGeoRateLimited(req.ip || 'unknown')) {
      res.status(429).json({ error: 'Too many location requests. Please wait a moment.' });
      return;
    }

    const rawLat = req.query.lat;
    const rawLng = req.query.lng;
    const rawAddress = typeof req.query.address === 'string' ? req.query.address.trim() : '';

    let cacheKey = '';
    let url = '';
    let isReverse = false;

    if (rawLat !== undefined && rawLng !== undefined) {
      const lat = Number(rawLat);
      const lng = Number(rawLng);
      if (!Number.isFinite(lat) || !Number.isFinite(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
        res.status(400).json({ error: 'Invalid coordinates.' });
        return;
      }
      isReverse = true;
      cacheKey = `r:${lat.toFixed(4)},${lng.toFixed(4)}`;
      const params = new URLSearchParams({
        format: 'jsonv2',
        lat: lat.toFixed(6),
        lon: lng.toFixed(6),
        zoom: '16'
      });
      url = `https://nominatim.openstreetmap.org/reverse?${params.toString()}`;
    } else if (rawAddress && rawAddress.length >= 2 && rawAddress.length <= 180) {
      cacheKey = `a:${rawAddress.toLowerCase()}`;
      const params = new URLSearchParams({
        format: 'jsonv2',
        q: rawAddress,
        limit: '1'
      });
      url = `https://nominatim.openstreetmap.org/search?${params.toString()}`;
    } else {
      res.status(400).json({ error: 'Provide either lat/lng or an address.' });
      return;
    }

    if (geocodeCache.has(cacheKey)) {
      res.json(geocodeCache.get(cacheKey));
      return;
    }

    const response = await politeNominatimFetch(url);
    if (response.status === 429) {
      res.status(429).json({ error: 'Free geocoding service is busy. Try again in a moment.' });
      return;
    }
    if (!response.ok) {
      res.status(502).json({ error: 'Could not look up location right now.' });
      return;
    }

    const data = await response.json().catch(() => null);
    const first = isReverse ? data : (Array.isArray(data) ? data[0] : null);
    if (!first || !first.lat || !first.lon) {
      res.status(404).json({ error: 'Location not found.' });
      return;
    }

    const payload = {
      formattedAddress: String(first.display_name || '').slice(0, 180),
      lat: Number(first.lat),
      lng: Number(first.lon)
    };
    if (!Number.isFinite(payload.lat) || !Number.isFinite(payload.lng)) {
      res.status(404).json({ error: 'Location not found.' });
      return;
    }

    if (geocodeCache.size > 300) {
      const oldestKey = geocodeCache.keys().next().value;
      if (oldestKey) geocodeCache.delete(oldestKey);
    }
    geocodeCache.set(cacheKey, payload);
    res.json(payload);
  } catch (error) {
    console.error('Geocode proxy error:', error instanceof Error ? error.message : String(error));
    res.status(500).json({ error: 'Could not look up location right now.' });
  }
});

function extractPublicIp(req) {
  const forwarded = typeof req.headers['x-forwarded-for'] === 'string' ? req.headers['x-forwarded-for'] : '';
  const candidates = [
    ...forwarded.split(',').map((part) => part.trim()),
    String(req.ip || '')
  ];
  for (const raw of candidates) {
    const ip = raw.replace(/^::ffff:/i, '').trim();
    if (!ip || ip === '::1') continue;
    if (/^(127\.|10\.|192\.168\.|169\.254\.|0\.)/.test(ip)) continue;
    if (/^172\.(1[6-9]|2\d|3[01])\./.test(ip)) continue;
    if (/^(fc|fd|fe80)/i.test(ip)) continue;
    if (/^[0-9a-f:.]{3,45}$/i.test(ip)) return ip;
  }
  return '';
}

// 100% free approximate IP location fallback when browser GPS is blocked in iframes/desktops
app.get('/api/approx-location', async (req, res) => {
  try {
    if (isGeoRateLimited(req.ip || 'unknown')) {
      res.status(429).json({ error: 'Too many location requests. Please wait a moment.' });
      return;
    }
    const publicIp = extractPublicIp(req);
    const upstreamUrl = publicIp
      ? `https://get.geojs.io/v1/ip/geo/${encodeURIComponent(publicIp)}.json`
      : 'https://get.geojs.io/v1/ip/geo.json';

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    let response;
    try {
      response = await fetch(upstreamUrl, {
        headers: { Accept: 'application/json' },
        signal: controller.signal
      });
    } finally {
      clearTimeout(timer);
    }

    if (!response.ok) {
      res.status(502).json({ error: 'Approximate location lookup unavailable.' });
      return;
    }

    const data = await response.json().catch(() => null);
    const lat = Number(data?.latitude);
    const lng = Number(data?.longitude);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
      res.status(404).json({ error: 'Approximate location not found.' });
      return;
    }

    const city = String(data?.city || '').trim().slice(0, 80);
    const region = String(data?.region || '').trim().slice(0, 80);
    const country = String(data?.country || '').trim().slice(0, 80);
    const label = [city, region, country].filter(Boolean).join(', ');

    res.json({ lat, lng, city, region, country, label });
  } catch (error) {
    console.error('Approx location error:', error instanceof Error ? error.message : String(error));
    res.status(502).json({ error: 'Approximate location lookup unavailable.' });
  }
});

app.use((req, res, next) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    next();
    return;
  }
  if (req.path === '/') {
    res.sendFile(path.join(__dirname, 'index.html'));
    return;
  }
  if (PUBLIC_FILES.has(req.path)) {
    res.sendFile(path.join(__dirname, req.path.slice(1)));
    return;
  }
  if (path.extname(req.path)) {
    res.status(404).end();
    return;
  }
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, HOST, () => {
  console.log(`CLEAN BUDDY listening on http://${HOST}:${PORT}`);
});


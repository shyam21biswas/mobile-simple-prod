export const config = {
  runtime: 'edge',
};

type GeminiPart = {
  text?: string;
  inline_data?: {
    mime_type?: string;
    data?: string;
  };
};

type GeminiResponse = {
  candidates?: Array<{
    content?: {
      parts?: GeminiPart[];
    };
  }>;
};

type ExtractedPayload = {
  boardingPoints: string[];
  extractedText: string;
};

type RateLimitEntry = {
  windowStart: number;
  count: number;
};

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

const allowedImageTypes = new Set(['image/png', 'image/jpeg', 'image/webp']);
const maxImageBytes = 6 * 1024 * 1024;
const maxRawOcrTextLength = 16000;
const maxCityLength = 80;
const geminiRequestTimeoutMs = 25000;
const rateLimitWindowMs = 60 * 1000;
const maxRequestsPerWindow = 20;

const rateLimits = new Map<string, RateLimitEntry>();

const blockedCandidatePattern = /\b(?:boarding|dropping|select|continue|seat|fare|price|available|confirm)\b/i;

function jsonResponse(payload: unknown, status = 200, extraHeaders: HeadersInit = {}) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      ...corsHeaders,
      'Cache-Control': 'no-store',
      'Content-Type': 'application/json; charset=utf-8',
      ...extraHeaders,
    },
  });
}

function getClientIdentifier(request: Request) {
  const forwardedFor = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim();

  return (
    request.headers.get('x-vercel-ip')?.trim() ||
    request.headers.get('x-real-ip')?.trim() ||
    forwardedFor ||
    'unknown'
  );
}

function shouldAllowRequest(request: Request) {
  const clientId = getClientIdentifier(request);
  const now = Date.now();
  const existing = rateLimits.get(clientId);

  if (!existing || now - existing.windowStart >= rateLimitWindowMs) {
    rateLimits.set(clientId, { windowStart: now, count: 1 });
    return { allowed: true as const };
  }

  if (existing.count >= maxRequestsPerWindow) {
    return {
      allowed: false as const,
      retryAfterSeconds: Math.max(1, Math.ceil((rateLimitWindowMs - (now - existing.windowStart)) / 1000)),
    };
  }

  existing.count += 1;
  rateLimits.set(clientId, existing);

  return { allowed: true as const };
}

function isAllowedImageType(file: File) {
  return allowedImageTypes.has(file.type.toLowerCase());
}

function validateInput(image: File | null, rawOcrText: string, city: string) {
  if (!image && !rawOcrText.trim()) {
    return 'Provide a screenshot image or OCR text.';
  }

  if (image) {
    if (!isAllowedImageType(image)) {
      return 'Only PNG, JPG, JPEG, and WEBP images are supported.';
    }

    if (image.size > maxImageBytes) {
      return 'Image is too large. Please upload a file smaller than 6 MB.';
    }
  }

  if (rawOcrText.length > maxRawOcrTextLength) {
    return 'OCR text is too long.';
  }

  if (!city.trim()) {
    return 'City is required.';
  }

  if (city.trim().length > maxCityLength) {
    return 'City is too long.';
  }

  return null;
}

function normalizeName(value: string) {
  return value
    .replace(/\b(?:[01]?\d|2[0-3])[:.][0-5]\d(?:\s?(?:AM|PM))?\b/gi, ' ')
    .replace(/\b(?:0?[1-9]|[12]\d|3[01])\s?(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)\b/gi, ' ')
    .replace(/^[\d\s).:-]+/, '')
    .replace(/[|*\u2022\u00b7]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function normalizeKey(value: string) {
  return normalizeName(value).toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
}

function sanitizeCandidate(candidate: unknown) {
  const text = typeof candidate === 'string'
    ? candidate
    : candidate && typeof candidate === 'object'
      ? [
          (candidate as { name?: unknown }).name,
          (candidate as { label?: unknown }).label,
          (candidate as { placeName?: unknown }).placeName,
          (candidate as { text?: unknown }).text,
        ].find((value): value is string => typeof value === 'string') ?? ''
      : '';

  const name = normalizeName(text);
  const normalized = normalizeKey(name);

  if (!name || name.length < 3 || name.length > 90) {
    return null;
  }

  if (!/[a-z]/i.test(name) || blockedCandidatePattern.test(normalized)) {
    return null;
  }

  if (/^\d+$/.test(normalized) || normalized.split(/\s+/).length > 8) {
    return null;
  }

  return name;
}

function collectCandidates(payload: unknown): string[] {
  const candidateSources = Array.isArray(payload)
    ? payload
    : payload && typeof payload === 'object'
      ? [
          ...(Array.isArray((payload as { boardingPoints?: unknown }).boardingPoints) ? (payload as { boardingPoints: unknown[] }).boardingPoints : []),
          ...(Array.isArray((payload as { points?: unknown }).points) ? (payload as { points: unknown[] }).points : []),
          ...(Array.isArray((payload as { locations?: unknown }).locations) ? (payload as { locations: unknown[] }).locations : []),
        ]
      : [];

  const seen = new Set<string>();
  const names: string[] = [];

  for (const candidate of candidateSources) {
    const name = sanitizeCandidate(candidate);
    const key = name ? normalizeKey(name) : '';

    if (!name || !key || seen.has(key)) {
      continue;
    }

    seen.add(key);
    names.push(name);
  }

  if (names.length > 0) {
    return names;
  }

  if (typeof payload === 'string') {
    return payload
      .split(/\r?\n|,|;|•|\u2022/)
      .map((line) => sanitizeCandidate(line))
      .filter((line): line is string => Boolean(line));
  }

  return [];
}

function extractText(payload: unknown, fallbackText: string) {
  if (payload && typeof payload === 'object') {
    const candidateText = [
      (payload as { extractedText?: unknown }).extractedText,
      (payload as { rawText?: unknown }).rawText,
      (payload as { text?: unknown }).text,
    ].find((value): value is string => typeof value === 'string' && value.trim().length > 0);

    if (candidateText) {
      return candidateText.trim();
    }
  }

  return fallbackText.trim();
}

function stripCodeFences(text: string) {
  return text.replace(/^```(?:json)?\s*/i, '').replace(/```$/i, '').trim();
}

function parseJsonLikeText(text: string) {
  const stripped = stripCodeFences(text);

  try {
    return JSON.parse(stripped) as unknown;
  } catch {
    const objectStart = stripped.indexOf('{');
    const objectEnd = stripped.lastIndexOf('}');

    if (objectStart >= 0 && objectEnd > objectStart) {
      try {
        return JSON.parse(stripped.slice(objectStart, objectEnd + 1)) as unknown;
      } catch {
        // Ignore and fall through.
      }
    }

    const arrayStart = stripped.indexOf('[');
    const arrayEnd = stripped.lastIndexOf(']');

    if (arrayStart >= 0 && arrayEnd > arrayStart) {
      try {
        return JSON.parse(stripped.slice(arrayStart, arrayEnd + 1)) as unknown;
      } catch {
        // Ignore and fall through.
      }
    }

    return null;
  }
}

function collectModelText(response: GeminiResponse) {
  return (
    response.candidates?.[0]?.content?.parts
      ?.map((part) => part.text ?? '')
      .filter((part) => part.trim().length > 0)
      .join('\n')
      .trim() ?? ''
  );
}

async function fileToInlineData(image: File) {
  const bytes = new Uint8Array(await image.arrayBuffer());
  let binary = '';

  for (let offset = 0; offset < bytes.length; offset += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + 0x8000));
  }

  return {
    mime_type: image.type || 'image/png',
    data: btoa(binary),
  };
}

async function callGemini(image: File | null, rawOcrText: string, city: string): Promise<ExtractedPayload> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();

  if (!apiKey) {
    throw new Error('Missing GEMINI_API_KEY. Set it in Vercel project settings or .env.local.');
  }

  const prompt = [
    'You extract only bus boarding or pickup point names from a screenshot.',
    'Return JSON only with this exact schema: {"boardingPoints":["string"],"extractedText":"string"}.',
    'Ignore dropping points, dates, times, fares, seat numbers, buttons, and instructions.',
    'Keep landmark qualifiers when they identify the pickup location.',
    'If nothing is identifiable, return {"boardingPoints":[],"extractedText":""}.',
    `City context: ${city || 'unknown'}`,
    `OCR text:\n${rawOcrText || '(empty)'}`,
  ].join('\n');

  const parts: GeminiPart[] = [{ text: prompt }];

  if (image && image.size > 0) {
    parts.push({ inline_data: await fileToInlineData(image) });
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), geminiRequestTimeoutMs);

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        signal: controller.signal,
        body: JSON.stringify({
          contents: [{ role: 'user', parts }],
          generationConfig: {
            temperature: 0.2,
            maxOutputTokens: 512,
            responseMimeType: 'application/json',
          },
        }),
      },
    );

    if (!response.ok) {
      const errorText = await response.text();

      if (response.status === 429) {
        throw new Error('Gemini rate limit reached. Please try again in a moment.');
      }

      if (response.status >= 500) {
        throw new Error('Gemini is temporarily unavailable. Please retry later.');
      }

      throw new Error(`Gemini request failed with status ${response.status}: ${errorText.slice(0, 200)}`);
    }

    const payload = (await response.json()) as GeminiResponse;
    const modelText = collectModelText(payload);
    const parsed = parseJsonLikeText(modelText);

    return {
      boardingPoints: collectCandidates(parsed ?? modelText),
      extractedText: extractText(parsed, modelText),
    };
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new Error('Gemini request timed out. Please try again.');
    }

    throw error;
  } finally {
    clearTimeout(timeoutId);
  }
}

export default async function handler(request: Request) {
  if (request.method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: corsHeaders,
    });
  }

  if (request.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed' }, 405);
  }

  const rateLimit = shouldAllowRequest(request);

  if (!rateLimit.allowed) {
    return jsonResponse(
      { error: 'Too many requests. Please try again later.' },
      429,
      { 'Retry-After': String(rateLimit.retryAfterSeconds) },
    );
  }

  try {
    const formData = await request.formData();
    const imageValue = formData.get('image');
    const rawOcrText = String(formData.get('rawOcrText') ?? '').trim();
    const city = String(formData.get('city') ?? '').trim();
    const image = imageValue instanceof File ? imageValue : null;

    const validationError = validateInput(image, rawOcrText, city);

    if (validationError) {
      return jsonResponse({ error: validationError }, 400);
    }

    const result = await callGemini(image, rawOcrText, city);

    return jsonResponse(result);
  } catch (error) {
    console.error('Gemini boarding-point extraction failed', error);

    return jsonResponse(
      {
        error: error instanceof Error ? error.message : 'Gemini extraction failed.',
      },
      500,
    );
  }
}
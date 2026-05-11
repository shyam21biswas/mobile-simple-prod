import type { BoardingPoint } from '@/types/appFlow';

type LlmCandidate =
  | string
  | {
      name?: unknown;
      label?: unknown;
      placeName?: unknown;
      text?: unknown;
    };

type LlmExtractionResponse = {
  boardingPoints?: unknown;
  points?: unknown;
  locations?: unknown;
  extractedText?: unknown;
  rawText?: unknown;
  text?: unknown;
};

type LlmExtractionStatus = 'success' | 'unconfigured' | 'failed';

export type LlmExtractionResult = {
  status: LlmExtractionStatus;
  boardingPointNames: string[];
  extractedText?: string;
  error?: string;
};

type LlmExtractionInput = {
  image: File;
  rawOcrText: string;
  city: string;
};

const fallbackTimeoutMs = 30000;
const minimumConfidentLocalPoints = 2;
const timePattern = /\b(?:[01]?\d|2[0-3])[:.][0-5]\d(?:\s?(?:AM|PM))?\b/i;
const datePattern = /\b(?:0?[1-9]|[12]\d|3[01])\s?(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)\b/i;
const blockedCandidatePattern = /\b(?:boarding|dropping|select|continue|seat|fare|price|available|confirm)\b/i;

function getEndpoint() {
  const configuredEndpoint = import.meta.env.VITE_LLM_EXTRACTION_ENDPOINT?.trim() ?? '';

  if (configuredEndpoint) {
    return configuredEndpoint;
  }

  return import.meta.env.PROD ? '/api/extract-boarding-points' : '';
}

function normalizeName(value: string) {
  return value
    .replace(timePattern, ' ')
    .replace(datePattern, ' ')
    .replace(/^[\d\s).:-]+/, '')
    .replace(/[|*\u2022\u00b7]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function normalizeKey(value: string) {
  return normalizeName(value).toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
}

function getCandidateText(candidate: LlmCandidate) {
  if (typeof candidate === 'string') {
    return candidate;
  }

  return [candidate.name, candidate.label, candidate.placeName, candidate.text].find(
    (value): value is string => typeof value === 'string',
  ) ?? '';
}

function sanitizeCandidate(candidate: LlmCandidate) {
  const name = normalizeName(getCandidateText(candidate));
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

function toCandidateArray(value: unknown): LlmCandidate[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.filter((candidate): candidate is LlmCandidate => {
    if (typeof candidate === 'string') {
      return true;
    }

    return Boolean(candidate && typeof candidate === 'object');
  });
}

function extractCandidateNames(payload: LlmExtractionResponse | LlmCandidate[]) {
  const candidates = Array.isArray(payload)
    ? payload
    : [
        ...toCandidateArray(payload.boardingPoints),
        ...toCandidateArray(payload.points),
        ...toCandidateArray(payload.locations),
      ];
  const seen = new Set<string>();
  const names: string[] = [];

  for (const candidate of candidates) {
    const name = sanitizeCandidate(candidate);
    const key = name ? normalizeKey(name) : '';

    if (!name || !key || seen.has(key)) {
      continue;
    }

    seen.add(key);
    names.push(name);
  }

  return names;
}

function extractText(payload: LlmExtractionResponse) {
  const text = [payload.extractedText, payload.rawText, payload.text].find(
    (value): value is string => typeof value === 'string' && value.trim().length > 0,
  );

  return text?.trim();
}

function countUsableTextLines(rawText: string) {
  return rawText
    .split(/\r?\n/)
    .map((line) => normalizeName(line))
    .filter((line) => line.length >= 3 && /[a-z]/i.test(line) && !blockedCandidatePattern.test(line)).length;
}

export function shouldUseLlmExtractionFallback(rawText: string, localBoardingPoints: BoardingPoint[]) {
  if (localBoardingPoints.length === 0) {
    return true;
  }

  return localBoardingPoints.length < minimumConfidentLocalPoints && countUsableTextLines(rawText) >= 4;
}

export function mergeBoardingPointSources(localBoardingPoints: BoardingPoint[], llmNames: string[]) {
  const seen = new Set(localBoardingPoints.map((point) => normalizeKey(point.name)).filter(Boolean));
  const merged = [...localBoardingPoints];

  for (const name of llmNames) {
    const normalized = normalizeKey(name);

    if (!normalized || seen.has(normalized)) {
      continue;
    }

    seen.add(normalized);
    merged.push({
      id: crypto.randomUUID(),
      name,
    });
  }

  return merged;
}

export async function extractBoardingPointsWithLlm({
  image,
  rawOcrText,
  city,
}: LlmExtractionInput): Promise<LlmExtractionResult> {
  const endpoint = getEndpoint();

  if (!endpoint) {
    return {
      status: 'unconfigured',
      boardingPointNames: [],
    };
  }

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), fallbackTimeoutMs);

  try {
    const formData = new FormData();
    formData.append('image', image, image.name || 'boarding-screenshot');
    formData.append('rawOcrText', rawOcrText);
    formData.append('city', city);

    const response = await fetch(endpoint, {
      method: 'POST',
      body: formData,
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(`LLM fallback returned ${response.status}.`);
    }

    const payload = (await response.json()) as LlmExtractionResponse | LlmCandidate[];

    return {
      status: 'success',
      boardingPointNames: extractCandidateNames(payload),
      extractedText: Array.isArray(payload) ? undefined : extractText(payload),
    };
  } catch (error) {
    console.error('LLM boarding-point extraction failed', error);

    return {
      status: 'failed',
      boardingPointNames: [],
      error: error instanceof Error ? error.message : 'LLM fallback failed.',
    };
  } finally {
    window.clearTimeout(timeoutId);
  }
}

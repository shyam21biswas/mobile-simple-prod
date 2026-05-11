import type { BoardingPoint } from '@/types/appFlow';
import { knownBoardingPoints } from '@/data/knownBoardingPoints';
import { findBestKnownPoint } from '@/utils/fuzzyMatch';

const blockedLabels = [
  'select boarding and dropping points',
  'select boarding dropping points',
  'boarding point',
  'boarding points',
  'pickup point',
  'dropping point',
  'all boarding points',
  'bus details',
  'seat',
  'fare',
  'price',
  'continue',
  'confirm',
  'select',
  'available',
  'boarding',
  'dropping',
  'bangalore',
  'bengaluru',
  'pune',
  'all boarding points in bangalore',
  'boarding points in bangalore',
  'dropping points in pune',
];

const timePattern = /\b(?:[01]?\d|2[0-3])[:.][0-5]\d(?:\s?(?:AM|PM))?\b/i;
const datePattern = /\b(?:0?[1-9]|[12]\d|3[01])\s?(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)\b/i;
const monthPattern = /\b(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)\b/i;
const numberOnlyPattern = /^\d+$/;
const alphaOnlyPattern = /^[a-z\s'()/-]+$/i;
const symbolCleanupPattern = /[•|:\-]+/g;
const titleCasePattern = /^(?:[A-Z][a-z0-9'()/-]*)(?:\s+[A-Z0-9][a-z0-9'()/-]*){0,5}$/;
const boardingPlacePattern = /\b(station|circle|layout|toll|metro|junction|bus stop|stop|terminal|gate|flyover|cross|road|bridge|depot|junction|park|plaza|circle|campus|hotel|temple)\b/i;
const leadingNoisePattern = /^(near|infront of|in front of|opposite|opp\.?|beside|behind|towards|via)\b/i;
const subtitleNoisePattern = /\b(near|opposite|infront of|in front of|beside|behind|hotel|temple|petrol pump|bus stop|bus stand|junction|circle|gate|road|stop)\b/i;

function normalizeLine(value: string) {
  return value
    .replace(/&/g, ' and ')
    .replace(symbolCleanupPattern, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function normalizeForScan(value: string) {
  return normalizeLine(value)
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function compactForScan(value: string) {
  return normalizeForScan(value).replace(/\s+/g, '');
}

function normalizeCity(value: string) {
  return normalizeLine(value).toLowerCase();
}

function stripNoise(value: string) {
  return normalizeLine(value.replace(timePattern, '').replace(datePattern, ''));
}

function stripMatchNoise(value: string) {
  return normalizeLine(
    value
      .replace(timePattern, ' ')
      .replace(datePattern, ' ')
      .replace(/\b(?:AM|PM)\b/gi, ' '),
  );
}

function isTimeOnlyLine(value: string) {
  return timePattern.test(value) && value.replace(timePattern, '').trim().length === 0;
}

function isBlockedLabel(value: string) {
  const normalized = normalizeLine(value).toLowerCase();
  return blockedLabels.some((label) => normalized === label || normalized.includes(label));
}

function isDateOrTimeFragment(value: string) {
  const normalized = normalizeLine(value).toLowerCase();

  if (!normalized) {
    return true;
  }

  if (isTimeOnlyLine(value)) {
    return true;
  }

  if (datePattern.test(normalized)) {
    return true;
  }

  if (monthPattern.test(normalized) && normalized.split(/\s+/).length <= 2) {
    return true;
  }

  return /^\d{1,2}\s?(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)$/i.test(normalized);
}

function extractLocationLikeText(value: string) {
  return value
    .replace(timePattern, '')
    .replace(datePattern, '')
    .replace(/^[\d\W_]+/, '')
    .replace(/\b(?:AM|PM)\b/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function splitIntoSegments(value: string) {
  return value
    .split(/,|\|/)
    .map((segment) => segment.trim())
    .filter(Boolean);
}

function buildWindows(lines: string[]) {
  const windows: string[] = [];

  for (let index = 0; index < lines.length; index += 1) {
    const one = lines[index];
    const two = lines[index + 1] ? `${one} ${lines[index + 1]}` : one;
    const three = lines[index + 2] ? `${two} ${lines[index + 2]}` : two;

    windows.push(one, two, three);
  }

  return windows;
}

function scoreCandidate(value: string, city: string) {
  const cleanedValue = stripMatchNoise(value);
  const normalized = normalizeLine(cleanedValue).toLowerCase();
  const localMatch = findBestKnownPoint(cleanedValue, city);
  const wordCount = value.split(/\s+/).filter(Boolean).length;

  if (!normalized || isBlockedLabel(normalized)) {
    return -100;
  }

  if (isDateOrTimeFragment(normalized)) {
    return -100;
  }

  if (!alphaOnlyPattern.test(normalized.replace(/\s+/g, ' '))) {
    return -12;
  }

  if (leadingNoisePattern.test(normalized)) {
    return -20;
  }

  if (subtitleNoisePattern.test(normalized) && localMatch.score < 0.65) {
    return -8;
  }

  let score = 0;

  if (localMatch.score >= 0.85) {
    score += 8;
  } else if (localMatch.score >= 0.65) {
    score += 6;
  }

  if (boardingPlacePattern.test(normalized)) {
    score += 3;
  }

  if (titleCasePattern.test(value)) {
    score += 2;
  }

  if (wordCount >= 1 && wordCount <= 5) {
    score += 2;
  }

  if (wordCount > 5 && localMatch.score < 0.65) {
    score -= 3;
  }

  if (wordCount > 8 && localMatch.score < 0.85) {
    score -= 4;
  }

  if (/\d/.test(value)) {
    score -= 1;
  }

  if (/[a-z].*[a-z].*[a-z]/.test(value) && /^[a-z]/.test(value)) {
    score -= 1;
  }

  return score;
}

function pickBestCandidate(value: string, city: string) {
  const segments = splitIntoSegments(value);
  if (!segments.length) {
    return null;
  }

  const rankedSegments = segments
    .map((segment) => ({
      segment,
      score: scoreCandidate(segment, city),
    }))
    .filter((entry) => entry.score > -50)
    .sort((left, right) => right.score - left.score || left.segment.length - right.segment.length);

  return rankedSegments[0]?.segment ?? null;
}

function canonicalizeCandidate(value: string, city: string) {
  const cleanedValue = stripMatchNoise(value);
  const match = findBestKnownPoint(cleanedValue, city);

  if (match.match && match.score >= 0.65) {
    return {
      name: match.match.name,
      score: match.score,
    };
  }

  return {
    name: cleanedValue,
    score: 0,
  };
}

function pickBestCandidateFromWindows(lines: string[], city: string) {
  const windows = buildWindows(lines);

  const rankedWindows = windows
    .map((window) => ({
      candidate: pickBestCandidate(window, city),
      score: scoreCandidate(window, city),
    }))
    .filter((entry) => entry.candidate && entry.score > -20)
    .sort((left, right) => right.score - left.score || (left.candidate?.length ?? 0) - (right.candidate?.length ?? 0));

  return rankedWindows[0]?.candidate ?? null;
}

function extractKnownPointsFromText(rawText: string, city: string) {
  const compactText = compactForScan(rawText);
  const matches = new Map<string, { name: string; index: number }>();
  const normalizedCity = normalizeCity(city);

  for (const point of knownBoardingPoints) {
    if (normalizedCity && normalizeCity(point.city) !== normalizedCity && !normalizeCity(point.city).includes(normalizedCity)) {
      continue;
    }

    const candidates = [point.name, ...point.aliases];

    for (const candidate of candidates) {
      const compactCandidate = compactForScan(candidate);

      if (!compactCandidate) {
        continue;
      }

      const index = compactText.indexOf(compactCandidate);

      if (index === -1) {
        continue;
      }

      const existing = matches.get(point.name);

      if (!existing || index < existing.index) {
        matches.set(point.name, { name: point.name, index });
      }
    }
  }

  return [...matches.values()]
    .sort((left, right) => left.index - right.index)
    .map((entry) => entry.name);
}

export function parseBoardingPoints(rawText: string, city = ''): BoardingPoint[] {
  const seen = new Set<string>();
  const boardingPoints: BoardingPoint[] = [];

  for (const knownPoint of extractKnownPointsFromText(rawText, city)) {
    const normalizedKnownPoint = knownPoint.toLowerCase();

    if (seen.has(normalizedKnownPoint)) {
      continue;
    }

    seen.add(normalizedKnownPoint);
    boardingPoints.push({
      id: crypto.randomUUID(),
      name: knownPoint,
    });
  }

  const cleanedLines = rawText
    .split(/\r?\n/)
    .map((line) => normalizeLine(line))
    .map((line) => stripNoise(line))
    .filter((line) => line.length > 0);

  const mergedLines: string[] = [];

  cleanedLines.forEach((line) => {
    if (!line) {
      return;
    }

    if (isBlockedLabel(line) || isTimeOnlyLine(line) || isDateOrTimeFragment(line)) {
      return;
    }

    const lastLine = mergedLines[mergedLines.length - 1];
    const lastLooksWrapped = lastLine && ((lastLine.includes('(') && !lastLine.includes(')')) || /[-–—]$/.test(lastLine));
    const currentLooksLikeContinuation = !isBlockedLabel(line) && !isTimeOnlyLine(line) && /^[A-Z]/.test(line);

    if (lastLooksWrapped && currentLooksLikeContinuation) {
      mergedLines[mergedLines.length - 1] = `${lastLine} ${line}`.replace(/\s+/g, ' ').trim();
      return;
    }

    mergedLines.push(line);
  });

  mergedLines.forEach((line, lineIndex) => {
    if (numberOnlyPattern.test(line)) {
      return;
    }

    if (isBlockedLabel(line) || isDateOrTimeFragment(line)) {
      return;
    }

    const contextLines = mergedLines.slice(lineIndex, lineIndex + 3).map((entry) => extractLocationLikeText(entry).replace(/\s{2,}/g, ' '));
    const rawCandidate = pickBestCandidateFromWindows(contextLines, city) ?? pickBestCandidate(extractLocationLikeText(line).replace(/\s{2,}/g, ' '), city);
    const candidateResult = rawCandidate ? canonicalizeCandidate(rawCandidate, city) : null;
    const candidate = candidateResult?.name ?? rawCandidate;

    if (!candidate || candidate.length < 3 || isBlockedLabel(candidate)) {
      return;
    }

    if (isDateOrTimeFragment(candidate)) {
      return;
    }

    if (leadingNoisePattern.test(candidate.toLowerCase()) && (candidateResult?.score ?? 0) < 0.65) {
      return;
    }

    if (candidate.split(/\s+/).length > 6 && (candidateResult?.score ?? 0) < 0.65) {
      return;
    }

    if (subtitleNoisePattern.test(candidate.toLowerCase()) && (candidateResult?.score ?? 0) < 0.85) {
      return;
    }

    const normalizedCandidate = candidate.toLowerCase();

    if (seen.has(normalizedCandidate)) {
      return;
    }

    seen.add(normalizedCandidate);
    boardingPoints.push({
      id: crypto.randomUUID(),
      name: candidate,
    });
  });

  return boardingPoints;
}

/*
Sample cases:

Input:
Boarding Points
Madiwala Police Station 10:30 PM
Silk Board - 10:45 PM
Electronic City Toll 11:10 PM
Continue

Output:
[
  { id: '...', name: 'Madiwala Police Station' },
  { id: '...', name: 'Silk Board' },
  { id: '...', name: 'Electronic City Toll' }
]

Input:
Pickup Point
10:30 PM
| JNTU Bus Stop |
JNTU Bus Stop

Output:
[
  { id: '...', name: 'JNTU Bus Stop' }
]
*/
import Tesseract from 'tesseract.js';
import type { BoardingPoint } from '@/types/appFlow';

export function cleanOcrText(text: string) {
  return text
    .replace(/\r/g, '\n')
    .replace(/[|•·]/g, '\n')
    .replace(/\s+/g, ' ')
    .replace(/\n\s+/g, '\n')
    .trim();
}

export function extractBoardingPoints(text: string): BoardingPoint[] {
  const lines = cleanOcrText(text)
    .split(/\n|\s{2,}|(?:\d+\.)/)
    .map((line) => line.replace(/^[-–—*\s]+/, '').trim())
    .filter(Boolean);

  const candidates = lines
    .flatMap((line) => line.split(/,|\|/))
    .map((entry) => entry.trim())
    .filter((entry) => entry.length > 2)
    .map((entry) => entry.replace(/\s{2,}/g, ' '));

  const unique = new Map<string, BoardingPoint>();

  candidates.forEach((candidate) => {
    const normalized = candidate.toLowerCase().replace(/[^a-z0-9\s]/g, '').replace(/\s+/g, ' ').trim();

    if (!normalized || normalized.length < 3) {
      return;
    }

    if (!unique.has(normalized)) {
      unique.set(normalized, {
        id: crypto.randomUUID(),
        name: candidate,
      });
    }
  });

  return Array.from(unique.values());
}

export async function extractTextFromImage(file: File, onProgress?: (progress: number) => void) {
  const result = await Tesseract.recognize(file, 'eng', {
    logger: (message) => {
      if (message.status === 'recognizing text' && typeof message.progress === 'number') {
        onProgress?.(Math.round(message.progress * 100));
      }
    },
  });

  onProgress?.(100);
  return result.data.text;
}

export function demoOcrText() {
  return [
    '1. Hitech City Metro Station',
    '2. Madhapur Junction',
    '3. Gachibowli Flyover',
    '4. JNTU Bus Stop',
  ].join('\n');
}
import type { BoardingPoint, GeocodedPoint } from '@/types/appFlow';
import { findBestKnownPoint } from '@/utils/fuzzyMatch';

const MIN_NOMINATIM_INTERVAL_MS = 1100;
let nominatimQueue: Promise<void> = Promise.resolve();
let lastNominatimRequestAt = 0;

function sleep(duration: number) {
  return new Promise((resolve) => setTimeout(resolve, duration));
}

async function runNominatimRequest<T>(task: () => Promise<T>) {
  let release: (() => void) | undefined;
  const previousQueue = nominatimQueue;
  nominatimQueue = new Promise<void>((resolve) => {
    release = resolve;
  });

  await previousQueue;

  try {
    const elapsed = Date.now() - lastNominatimRequestAt;
    if (elapsed < MIN_NOMINATIM_INTERVAL_MS) {
      await sleep(MIN_NOMINATIM_INTERVAL_MS - elapsed);
    }

    lastNominatimRequestAt = Date.now();
    return await task();
  } finally {
    release?.();
  }
}

async function geocodeWithNominatim(query: string) {
  return runNominatimRequest(async () => {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&q=${encodeURIComponent(query)}`,
      {
        headers: {
          Accept: 'application/json',
        },
      },
    );

    if (!response.ok) {
      throw new Error(`Nominatim request failed with status ${response.status}`);
    }

    const data = (await response.json()) as Array<{ lat: string; lon: string }>;

    if (!data.length) {
      return null;
    }

    return {
      lat: Number(data[0].lat),
      lng: Number(data[0].lon),
    };
  });
}

export async function geocodeBoardingPoint(point: BoardingPoint, city: string): Promise<GeocodedPoint> {
  try {
    const localMatch = findBestKnownPoint(point.name, city);

    if (localMatch.match && localMatch.score >= 0.65) {
      return {
        id: point.id,
        name: point.name,
        lat: localMatch.match.lat,
        lng: localMatch.match.lng,
        confidence: localMatch.score >= 0.85 ? 'high' : 'medium',
        source: 'local',
      };
    }

    const query = `${point.name}, ${city}, India`;
    const result = await geocodeWithNominatim(query);

    if (!result) {
      return {
        id: point.id,
        name: point.name,
        confidence: 'low',
        source: 'failed',
        error: 'No geocoding match found.',
      };
    }

    return {
      id: point.id,
      name: point.name,
      lat: result.lat,
      lng: result.lng,
      confidence: 'medium',
      source: 'nominatim',
    };
  } catch (error) {
    return {
      id: point.id,
      name: point.name,
      confidence: 'low',
      source: 'failed',
      error: error instanceof Error ? error.message : 'Geocoding failed.',
    };
  }
}

export async function geocodeAllBoardingPoints(points: BoardingPoint[], city: string): Promise<GeocodedPoint[]> {
  const results: GeocodedPoint[] = [];

  for (const point of points) {
    const geocodedPoint = await geocodeBoardingPoint(point, city);

    results.push(geocodedPoint);
  }

  return results;
}
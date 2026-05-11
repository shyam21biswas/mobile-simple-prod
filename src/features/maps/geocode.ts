import { localBoardingPoints } from '@/data/boardingPoints';
import { knownLocations } from '@/data/knownLocations';

export type GeocodeResult = {
  lat?: number;
  lng?: number;
  source: 'local' | 'nominatim' | 'failed';
  confidence: 'high' | 'medium' | 'low';
  error?: string;
};

function normalize(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9\s]/g, '').replace(/\s+/g, ' ').trim();
}

function findLocalMatch(name: string, city: string) {
  const normalizedName = normalize(name);
  const normalizedCity = normalize(city);

  return localBoardingPoints.find((point) => {
    const pointName = normalize(point.name);

    if (normalizedName.length === 0) {
      return false;
    }

    const nameMatches =
      pointName === normalizedName ||
      pointName.includes(normalizedName) ||
      normalizedName.includes(pointName);

    if (!nameMatches) {
      return false;
    }

    return normalizedCity.length === 0 || normalize(point.city) === normalizedCity || normalize(point.city).includes(normalizedCity);
  });
}

export async function geocodeBoardingPoint(name: string, city: string): Promise<GeocodeResult> {
  const localMatch = findLocalMatch(name, city);

  if (localMatch) {
    return {
      lat: localMatch.lat,
      lng: localMatch.lng,
      source: 'local',
      confidence: 'high',
    };
  }

  const query = encodeURIComponent([name, city].filter(Boolean).join(', '));

  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&q=${query}`,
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
      return {
        source: 'failed',
        confidence: 'low',
        error: 'No geocoding match found.',
      };
    }

    return {
      lat: Number(data[0].lat),
      lng: Number(data[0].lon),
      source: 'nominatim',
      confidence: 'medium',
    };
  } catch (error) {
    return {
      source: 'failed',
      confidence: 'low',
      error: error instanceof Error ? error.message : 'Geocoding failed.',
    };
  }
}

function findKnownLocationMatch(name: string, city: string) {
  const normalizedName = normalize(name);
  const normalizedCity = normalize(city);

  return knownLocations.find((location) => {
    const locationName = normalize(location.name);
    const locationCity = normalize(location.city);

    if (!normalizedName) {
      return false;
    }

    const nameMatches =
      locationName === normalizedName ||
      locationName.includes(normalizedName) ||
      normalizedName.includes(locationName);

    if (!nameMatches) {
      return false;
    }

    return normalizedCity.length === 0 || locationCity === normalizedCity || locationCity.includes(normalizedCity);
  });
}

export async function geocodePlace(query: string, city: string): Promise<GeocodeResult> {
  const knownMatch = findKnownLocationMatch(query, city);

  if (knownMatch) {
    return {
      lat: knownMatch.lat,
      lng: knownMatch.lng,
      source: 'local',
      confidence: 'high',
    };
  }

  const localBoardingMatch = findLocalMatch(query, city);

  if (localBoardingMatch) {
    return {
      lat: localBoardingMatch.lat,
      lng: localBoardingMatch.lng,
      source: 'local',
      confidence: 'medium',
    };
  }

  const queryText = encodeURIComponent([query, city].filter(Boolean).join(', '));

  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&q=${queryText}`,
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
      return {
        source: 'failed',
        confidence: 'low',
        error: 'No geocoding match found.',
      };
    }

    return {
      lat: Number(data[0].lat),
      lng: Number(data[0].lon),
      source: 'nominatim',
      confidence: 'medium',
    };
  } catch (error) {
    return {
      source: 'failed',
      confidence: 'low',
      error: error instanceof Error ? error.message : 'Geocoding failed.',
    };
  }
}
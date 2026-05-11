export type LocationSource = 'geo' | 'manual' | 'demo';
export type GeocodeSource = 'local' | 'nominatim' | 'manual' | 'unknown';

export interface Coordinates {
  lat: number;
  lng: number;
}

export interface UserLocation {
  label: string;
  coordinates: Coordinates;
  source: LocationSource;
}

export interface BoardingPointCandidate {
  id: string;
  rawText: string;
  label: string;
  normalizedLabel: string;
  cityHint?: string;
  isEditable: boolean;
}

export interface GeocodedBoardingPoint extends BoardingPointCandidate {
  coordinates?: Coordinates;
  geocodeSource: GeocodeSource;
  geocodeConfidence: number;
  distanceMeters?: number;
  distanceLabel?: string;
  status: 'resolved' | 'partial' | 'failed';
  failureReason?: string;
}

export interface RankingResult {
  recommendedId?: string;
  items: GeocodedBoardingPoint[];
  confidenceScore: number;
}

export interface OcrResult {
  rawText: string;
  progress: number;
  confidence?: number;
  language?: string;
}

export interface FeatureHighlight {
  title: string;
  description: string;
  icon: 'scan-text' | 'route' | 'map-pinned';
}

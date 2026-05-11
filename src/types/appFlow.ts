export type BoardingPoint = {
  id: string;
  name: string;
};

export type UserLocation = {
  lat: number;
  lng: number;
  label?: string;
};

export type GeocodedPoint = {
  id: string;
  name: string;
  lat?: number;
  lng?: number;
  distanceKm?: number;
  confidence: 'high' | 'medium' | 'low';
  source: 'local' | 'nominatim' | 'failed';
  error?: string;
};

export type AppStep = 'LANDING' | 'UPLOAD' | 'REVIEW' | 'LOCATION' | 'RESULTS';

export interface BoardEasyState {
  currentStep: AppStep;
  uploadedImage: File | null;
  uploadedImageUrl: string | null;
  ocrProgress: number;
  boardingPoints: BoardingPoint[];
  userLocation: UserLocation | null;
  city: string;
  geocodedResults: GeocodedPoint[];
  isLoading: boolean;
  error: string | null;
}
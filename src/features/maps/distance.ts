import type { UserLocation } from '@/types/appFlow';

const earthRadiusKm = 6371;

const toRadians = (value: number) => (value * Math.PI) / 180;

export function haversineDistanceKm(
  origin: UserLocation,
  destination: { lat: number; lng: number },
) {
  const deltaLat = toRadians(destination.lat - origin.lat);
  const deltaLng = toRadians(destination.lng - origin.lng);

  const a =
    Math.sin(deltaLat / 2) * Math.sin(deltaLat / 2) +
    Math.cos(toRadians(origin.lat)) * Math.cos(toRadians(destination.lat)) *
      Math.sin(deltaLng / 2) * Math.sin(deltaLng / 2);

  return 2 * earthRadiusKm * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}
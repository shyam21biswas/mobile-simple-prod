import type { GeocodedPoint, UserLocation } from '@/types/appFlow';

const earthRadiusKm = 6371;

function toRadians(value: number) {
  return (value * Math.PI) / 180;
}

export function calculateDistanceKm(
  userLat: number,
  userLng: number,
  pointLat: number,
  pointLng: number,
): number {
  const deltaLat = toRadians(pointLat - userLat);
  const deltaLng = toRadians(pointLng - userLng);

  const a =
    Math.sin(deltaLat / 2) * Math.sin(deltaLat / 2) +
    Math.cos(toRadians(userLat)) * Math.cos(toRadians(pointLat)) *
      Math.sin(deltaLng / 2) * Math.sin(deltaLng / 2);

  return 2 * earthRadiusKm * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function roundDistance(distanceKm: number) {
  return Math.round(distanceKm * 100) / 100;
}

export function rankBoardingPointsByDistance(points: GeocodedPoint[], userLocation: UserLocation): GeocodedPoint[] {
  return points
    .map((point, index) => {
      const hasValidCoordinates = point.lat !== undefined && point.lng !== undefined;
      const isFailed = point.source === 'failed';

      if (!hasValidCoordinates || isFailed) {
        return {
          point,
          index,
          hasDistance: false,
          isFailed,
        };
      }

      const distanceKm = calculateDistanceKm(userLocation.lat, userLocation.lng, point.lat!, point.lng!);

      return {
        point: {
          ...point,
          distanceKm: roundDistance(distanceKm),
        },
        index,
        hasDistance: true,
        isFailed: false,
      };
    })
    .sort((left, right) => {
      if (left.isFailed && !right.isFailed) {
        return 1;
      }

      if (!left.isFailed && right.isFailed) {
        return -1;
      }

      if (left.hasDistance && !right.hasDistance) {
        return -1;
      }

      if (!left.hasDistance && right.hasDistance) {
        return 1;
      }

      if (!left.hasDistance && !right.hasDistance) {
        return left.index - right.index;
      }

      const leftDistance = left.point.distanceKm ?? Number.POSITIVE_INFINITY;
      const rightDistance = right.point.distanceKm ?? Number.POSITIVE_INFINITY;

      if (leftDistance === rightDistance) {
        return left.index - right.index;
      }

      return leftDistance - rightDistance;
    })
    .map((entry) => entry.point);
}
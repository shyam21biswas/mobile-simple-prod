export function formatDistance(distanceMeters?: number) {
  if (typeof distanceMeters !== 'number' || Number.isNaN(distanceMeters)) {
    return '—';
  }

  if (distanceMeters < 1000) {
    return `${Math.round(distanceMeters)} m`;
  }

  return `${(distanceMeters / 1000).toFixed(1)} km`;
}

export function formatConfidence(score: number) {
  const normalized = Math.max(0, Math.min(100, Math.round(score)));
  return `${normalized}%`;
}

export function createGoogleMapsSearchLink(name: string, city: string): string {
  const query = [name, city, 'India'].filter(Boolean).join(', ');
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

export function createGoogleMapsDirectionsLink(
  userLat: number,
  userLng: number,
  destLat: number,
  destLng: number,
): string {
  return `https://www.google.com/maps/dir/?api=1&origin=${userLat},${userLng}&destination=${destLat},${destLng}&travelmode=driving`;
}
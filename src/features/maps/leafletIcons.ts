import L from 'leaflet';

export const boardingPointIcon = L.divIcon({
  className: 'boardeasy-marker',
  html: '<div style="width:14px;height:14px;border-radius:9999px;background:#2563eb;border:3px solid white;box-shadow:0 8px 18px rgba(37,99,235,0.35)"></div>',
  iconSize: [14, 14],
  iconAnchor: [7, 7],
});

export const failedPointIcon = L.divIcon({
  className: 'boardeasy-marker',
  html: '<div style="width:14px;height:14px;border-radius:9999px;background:#94a3b8;border:3px solid white;box-shadow:0 8px 18px rgba(148,163,184,0.35)"></div>',
  iconSize: [14, 14],
  iconAnchor: [7, 7],
});

export const recommendedIcon = L.divIcon({
  className: 'boardeasy-marker',
  html: '<div style="width:18px;height:18px;border-radius:9999px;background:#10b981;border:4px solid white;box-shadow:0 8px 18px rgba(16,185,129,0.35)"></div>',
  iconSize: [18, 18],
  iconAnchor: [9, 9],
});

export const userLocationIcon = L.divIcon({
  className: 'boardeasy-marker',
  html: '<div style="width:18px;height:18px;border-radius:9999px;background:#f59e0b;border:4px solid white;box-shadow:0 8px 18px rgba(245,158,11,0.35)"></div>',
  iconSize: [18, 18],
  iconAnchor: [9, 9],
});
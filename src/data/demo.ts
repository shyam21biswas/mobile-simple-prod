import type { FeatureHighlight } from '@/types/boardeasy';

export const featureHighlights: FeatureHighlight[] = [
  {
    title: 'Screenshot to shortlist',
    description: 'Extract boarding-point names from bus ticket screenshots in seconds.',
    icon: 'scan-text',
  },
  {
    title: 'Nearest-first ranking',
    description: 'Compare all boarding points against your location and get one clear recommendation.',
    icon: 'route',
  },
  {
    title: 'Fallback geocoding',
    description: 'Use a local dataset first, then Nominatim when a boarding point is not in the dataset.',
    icon: 'map-pinned',
  },
];

export const demoSteps = [
  'Upload screenshot',
  'Extract boarding points',
  'Confirm your location',
  'View nearest stop',
];

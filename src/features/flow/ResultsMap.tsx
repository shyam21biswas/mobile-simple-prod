import type { ComponentType } from 'react';
import { useEffect, useMemo } from 'react';
import { MapContainer, Marker, Popup, TileLayer, useMap } from 'react-leaflet';
import type { GeocodedPoint, UserLocation } from '@/types/appFlow';
import { boardingPointIcon, recommendedIcon, userLocationIcon } from '@/features/maps/leafletIcons';
import { createGoogleMapsDirectionsLink, createGoogleMapsSearchLink } from '@/utils/googleMapsLink';
import { Badge, Button } from '@/components/ui';

const AnyMapContainer = MapContainer as unknown as ComponentType<any>;
const AnyTileLayer = TileLayer as unknown as ComponentType<any>;
const AnyMarker = Marker as unknown as ComponentType<any>;
const AnyPopup = Popup as unknown as ComponentType<any>;

interface ResultsMapProps {
  userLocation: UserLocation;
  city: string;
  results: GeocodedPoint[];
}

function FitBounds({ userLocation, results }: { userLocation: UserLocation; results: GeocodedPoint[] }) {
  const map = useMap();

  const bounds = useMemo(() => {
    const validPoints = results.filter((result): result is GeocodedPoint & Required<Pick<GeocodedPoint, 'lat' | 'lng'>> => {
      return result.lat !== undefined && result.lng !== undefined && result.source !== 'failed';
    });

    const latLngs: [number, number][] = [
      [userLocation.lat, userLocation.lng],
      ...validPoints.map((point) => [point.lat, point.lng] as [number, number]),
    ];

    return latLngs;
  }, [results, userLocation.lat, userLocation.lng]);

  useEffect(() => {
    if (bounds.length === 1) {
      map.setView(bounds[0], 14);
      return;
    }

    map.fitBounds(bounds, { padding: [40, 40] });
  }, [bounds, map]);

  return null;
}

export function ResultsMap({ userLocation, city, results }: ResultsMapProps) {
  const resolvedResults = results.filter(
    (result): result is GeocodedPoint & Required<Pick<GeocodedPoint, 'lat' | 'lng'>> =>
      result.lat !== undefined && result.lng !== undefined && result.source !== 'failed',
  );

  const recommended = resolvedResults[0];
  const center: [number, number] = recommended ? [recommended.lat, recommended.lng] : [userLocation.lat, userLocation.lng];

  const markerResults = useMemo(() => {
    return resolvedResults.map((result, index) => ({
      ...result,
      isRecommended: index === 0,
      searchLink: createGoogleMapsSearchLink(result.name, city),
      directionsLink: createGoogleMapsDirectionsLink(userLocation.lat, userLocation.lng, result.lat, result.lng),
    }));
  }, [city, resolvedResults, userLocation.lat, userLocation.lng]);

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 shadow-soft">
      <AnyMapContainer center={center} zoom={13} scrollWheelZoom className="h-[380px] w-full">
        <AnyTileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <FitBounds userLocation={userLocation} results={results} />

        <AnyMarker position={[userLocation.lat, userLocation.lng]} icon={userLocationIcon}>
          <AnyPopup>
            <div className="space-y-2 text-sm">
              <p className="font-semibold text-slate-950">Your location</p>
              <p className="text-slate-600">Selected starting point</p>
            </div>
          </AnyPopup>
        </AnyMarker>

        {markerResults.map((result) => (
          <AnyMarker
            key={result.id}
            position={[result.lat, result.lng]}
            icon={result.isRecommended ? recommendedIcon : boardingPointIcon}
          >
            <AnyPopup>
              <div className="space-y-3 text-sm">
                <div className="space-y-1">
                  <p className="font-semibold text-slate-950">{result.name}</p>
                  <p className="text-slate-600">
                    {typeof result.distanceKm === 'number' ? `${result.distanceKm.toFixed(2)} km away` : 'Distance unavailable'}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Badge tone={result.confidence === 'high' ? 'success' : result.confidence === 'medium' ? 'warning' : 'danger'}>
                    {result.confidence} confidence
                  </Badge>
                  <Badge tone="default">{result.source}</Badge>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => window.open(result.searchLink, '_blank', 'noopener,noreferrer')}
                    type="button"
                  >
                    Open in Google Maps
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => window.open(result.directionsLink, '_blank', 'noopener,noreferrer')}
                    type="button"
                  >
                    Get Directions
                  </Button>
                </div>
              </div>
            </AnyPopup>
          </AnyMarker>
        ))}
      </AnyMapContainer>
    </div>
  );
}
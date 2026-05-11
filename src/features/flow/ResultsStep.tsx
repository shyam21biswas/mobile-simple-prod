import { Suspense, lazy } from 'react';
import { Badge, Button, Card, ErrorMessage, LoadingSpinner } from '@/components/ui';
import type { GeocodedPoint, UserLocation } from '@/types/appFlow';
import { createGoogleMapsDirectionsLink, createGoogleMapsSearchLink } from '@/utils/googleMapsLink';
import { cn } from '@/utils/cn';

const ResultsMap = lazy(() => import('./ResultsMap').then((module) => ({ default: module.ResultsMap })));

interface ResultsStepProps {
  geocodedResults: GeocodedPoint[];
  userLocation: UserLocation | null;
  city: string;
  isLoading: boolean;
  error: string | null;
  onRestart: () => void;
  onBack: () => void;
}

export function ResultsStep({
  geocodedResults,
  userLocation,
  city,
  isLoading,
  error,
  onRestart,
  onBack,
}: ResultsStepProps) {
  const validResults = geocodedResults.filter(
    (result): result is GeocodedPoint & Required<Pick<GeocodedPoint, 'lat' | 'lng'>> =>
      result.lat !== undefined && result.lng !== undefined && result.source !== 'failed',
  );

  const failedResults = geocodedResults.filter((result) => result.source === 'failed' || result.lat === undefined || result.lng === undefined);
  const recommended = validResults[0] ?? null;

  const getCardTone = (confidence: GeocodedPoint['confidence']) => {
    if (confidence === 'high') return 'success';
    if (confidence === 'medium') return 'warning';
    return 'danger';
  };

  const openLink = (url: string) => {
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <section className="py-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-[1.02fr_0.98fr]">
          <div className="order-2 space-y-6 lg:order-1">
            <Card>
              <Badge tone="success">Step 5</Badge>
              <h2 className="mt-3 text-2xl font-semibold text-slate-950">Your results</h2>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                BoardEasy ranks all boarding points from {city || 'your city'} using local-first geocoding and distance from your selected location.
              </p>

              {error ? (
                <div className="mt-6">
                  <ErrorMessage description={error} />
                </div>
              ) : null}

              {isLoading ? (
                <div className="mt-6">
                  <LoadingSpinner label="Ranking boarding points" />
                </div>
              ) : null}

              {!isLoading && recommended ? (
                <div className="mt-6 rounded-3xl border border-emerald-200 bg-emerald-50/70 p-5 shadow-soft">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="space-y-2">
                      <Badge tone="success">Best Boarding Point</Badge>
                      <h3 className="text-xl font-semibold text-slate-950">{recommended.name}</h3>
                      <p className="text-sm leading-6 text-slate-700">
                        Nearest available boarding point from your selected location.
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Badge tone={getCardTone(recommended.confidence)}>{recommended.confidence} confidence</Badge>
                      <Badge tone="default">{recommended.source}</Badge>
                    </div>
                  </div>

                  <div className="mt-4 grid gap-3 sm:grid-cols-3">
                    <div className="rounded-2xl bg-white p-4">
                      <p className="text-xs uppercase tracking-wide text-slate-500">Distance</p>
                      <p className="mt-1 text-lg font-semibold text-slate-950">
                        {typeof recommended.distanceKm === 'number' ? `${recommended.distanceKm.toFixed(2)} km` : 'Unavailable'}
                      </p>
                    </div>
                    <div className="rounded-2xl bg-white p-4">
                      <p className="text-xs uppercase tracking-wide text-slate-500">Source</p>
                      <p className="mt-1 text-lg font-semibold text-slate-950">{recommended.source}</p>
                    </div>
                    <div className="rounded-2xl bg-white p-4">
                      <p className="text-xs uppercase tracking-wide text-slate-500">Confidence</p>
                      <p className="mt-1 text-lg font-semibold text-slate-950">{recommended.confidence}</p>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-3">
                    <Button
                      variant="secondary"
                      onClick={() => openLink(createGoogleMapsSearchLink(recommended.name, city))}
                      type="button"
                    >
                      Open in Google Maps
                    </Button>
                    {userLocation ? (
                      <Button
                        onClick={() => openLink(createGoogleMapsDirectionsLink(userLocation.lat, userLocation.lng, recommended.lat, recommended.lng))}
                        type="button"
                      >
                        Get Directions
                      </Button>
                    ) : null}
                  </div>
                </div>
              ) : null}

              {!isLoading && geocodedResults.length > 0 ? (
                <div className="mt-6 space-y-4">
                  <div>
                    <p className="text-sm font-semibold text-slate-950">Ranked boarding points</p>
                    <p className="mt-1 text-sm text-slate-600">Ordered from nearest to farthest.</p>
                  </div>

                  <div className="space-y-3">
                    {geocodedResults.map((result, index) => {
                      const isResolved = result.lat !== undefined && result.lng !== undefined && result.source !== 'failed';
                      const resolvedLat = isResolved ? result.lat : undefined;
                      const resolvedLng = isResolved ? result.lng : undefined;
                      const searchLink = createGoogleMapsSearchLink(result.name, city);
                      const directionsLink = isResolved && userLocation && resolvedLat !== undefined && resolvedLng !== undefined
                        ? createGoogleMapsDirectionsLink(userLocation.lat, userLocation.lng, resolvedLat, resolvedLng)
                        : '';

                      return (
                        <Card
                          key={result.id}
                          className={cn(
                            index === 0 && isResolved ? 'border-emerald-200 bg-emerald-50/50' : 'bg-white',
                            !isResolved ? 'border-slate-200 bg-slate-50' : '',
                          )}
                        >
                          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                            <div className="space-y-2">
                              <div className="flex flex-wrap items-center gap-2">
                                <p className="text-sm font-semibold text-slate-950">{result.name}</p>
                                {index === 0 && isResolved ? <Badge tone="success">Recommended</Badge> : null}
                                {!isResolved ? <Badge tone="danger">Failed</Badge> : null}
                              </div>
                              <p className="text-sm text-slate-600">
                                {isResolved
                                  ? typeof result.distanceKm === 'number'
                                    ? `${result.distanceKm.toFixed(2)} km away`
                                    : 'Distance unavailable'
                                  : result.error ?? 'Could not resolve this location.'}
                              </p>
                              <p className="text-xs uppercase tracking-wide text-slate-500">Source: {result.source}</p>
                            </div>
                            <div className="flex flex-wrap gap-2">
                              <Badge tone={getCardTone(result.confidence)}>{result.confidence} confidence</Badge>
                            </div>
                          </div>
                          <div className="mt-4 flex flex-wrap gap-3">
                            <Button variant="secondary" size="sm" onClick={() => openLink(searchLink)} type="button">
                              Open in Google Maps
                            </Button>
                            {directionsLink ? (
                              <Button size="sm" onClick={() => openLink(directionsLink)} type="button">
                                Get Directions
                              </Button>
                            ) : null}
                          </div>
                        </Card>
                      );
                    })}
                  </div>
                </div>
              ) : null}

              {!isLoading && failedResults.length > 0 ? (
                <div className="mt-6 rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-4">
                  <p className="text-sm font-semibold text-slate-950">Failed locations</p>
                  <div className="mt-3 space-y-3">
                    {failedResults.map((result) => (
                      <div key={result.id} className="rounded-xl bg-white p-3 text-sm text-slate-600">
                        <p className="font-medium text-slate-900">{result.name}</p>
                        <p className="mt-1">{result.error ?? 'Could not resolve this location.'}</p>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}

              <div className="mt-6 flex flex-wrap gap-3">
                <Button variant="secondary" onClick={onBack} type="button">
                  Edit and retry
                </Button>
                <Button variant="ghost" onClick={onRestart} type="button">
                  Start over
                </Button>
              </div>
            </Card>
          </div>

          <div className="order-1 space-y-6 lg:order-2">
            <Card>
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-slate-950">Interactive map</p>
                  <p className="mt-1 text-sm text-slate-600">User location, all valid boarding points, and the nearest recommendation.</p>
                </div>
              </div>

              <div className="mt-4">
                {userLocation && geocodedResults.length > 0 ? (
                  <Suspense
                    fallback={
                      <div className="flex h-[420px] items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50 text-slate-500">
                        Loading map...
                      </div>
                    }
                  >
                    <ResultsMap userLocation={userLocation} city={city} results={geocodedResults} />
                  </Suspense>
                ) : (
                  <div className="flex h-[420px] items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50 text-slate-500">
                    Map will appear when results are ready.
                  </div>
                )}
              </div>
            </Card>
          </div>
        </div>
      </div>
    </section>
  );
}
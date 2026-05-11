import { useState, type ChangeEvent } from 'react';
import { CheckCircle2, Clock3, LocateFixed, MapPinned, Navigation2, Search } from 'lucide-react';
import { Badge, Button, Card, ErrorMessage, Input, LoadingSpinner } from '@/components/ui';

interface LocationStepProps {
  city: string;
  userLocation: { lat: number; lng: number; label?: string } | null;
  isLoading: boolean;
  error: string | null;
  onCityChange: (value: string) => void;
  onFindNearest: () => void | Promise<void>;
  onUseCurrentLocation: (city: string) => Promise<boolean>;
  onResolveManualLocation: (location: string, city: string) => Promise<boolean>;
}

export function LocationStep({
  city,
  userLocation,
  isLoading,
  error,
  onCityChange,
  onFindNearest,
  onUseCurrentLocation,
  onResolveManualLocation,
}: LocationStepProps) {
  const [manualLocation, setManualLocation] = useState(userLocation?.label ?? '');
  const [localError, setLocalError] = useState<string | null>(null);

  const cityRequired = city.trim().length > 0;
  const busy = isLoading;
  const hasResolvedLocation = userLocation !== null;

  const useCurrentLocation = async () => {
    setLocalError(null);
    const success = await onUseCurrentLocation(city);
  };

  const resolveManualLocation = async () => {
    if (!cityRequired) {
      setLocalError('City is required for better boarding point matching.');
      return;
    }

    if (!manualLocation.trim()) {
      setLocalError('Please enter your area or landmark.');
      return;
    }

    setLocalError(null);
    const success = await onResolveManualLocation(manualLocation, city);
  };

  return (
    <section className="py-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-[1.08fr_0.92fr]">
          <Card>
            <Badge tone="brand">Step 4</Badge>
            <h2 className="mt-3 text-2xl font-semibold text-slate-950">Where are you starting from?</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              City is required for better boarding point matching. You can allow your current location or enter your area manually.
            </p>

            {error ? (
              <div className="mt-6">
                <ErrorMessage description={error} />
              </div>
            ) : null}
            {localError ? (
              <div className="mt-4">
                <ErrorMessage description={localError} />
              </div>
            ) : null}

            <div className="mt-6 grid gap-4">
              <Input
                label="City"
                value={city}
                onChange={(event: ChangeEvent<HTMLInputElement>) => onCityChange(event.target.value)}
                placeholder="City, e.g. Bengaluru"
                leftIcon={<MapPinned size={16} />}
                hint="Required for better boarding point matching."
                error={cityRequired ? undefined : 'City is required.'}
              />

              <div className="grid gap-4 md:grid-cols-2">
                <Card className="bg-slate-50" hover>
                  <div className="flex h-full flex-col justify-between gap-4">
                    <div className="space-y-3">
                      <div className="flex items-center gap-3">
                        <div className="rounded-2xl bg-brand-50 p-3 text-brand-700">
                          <LocateFixed size={18} />
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-slate-950">Use my current location</p>
                          <p className="text-sm text-slate-600">Allow browser location access and we will rank the nearest boarding point.</p>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <Button
                        onClick={useCurrentLocation}
                        disabled={busy || !cityRequired}
                        leftIcon={busy ? <Clock3 size={16} className="animate-spin" /> : <Navigation2 size={16} />}
                      >
                        Allow Location
                      </Button>
                      {hasResolvedLocation ? (
                        <div className="flex items-center gap-2 rounded-xl bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
                          <CheckCircle2 size={16} /> Current location ready
                        </div>
                      ) : null}
                    </div>
                  </div>
                </Card>

                <Card className="bg-slate-50" hover>
                  <div className="flex h-full flex-col justify-between gap-4">
                    <div className="space-y-3">
                      <div className="flex items-center gap-3">
                        <div className="rounded-2xl bg-brand-50 p-3 text-brand-700">
                          <Search size={18} />
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-slate-950">Enter manually</p>
                          <p className="text-sm text-slate-600">Use your area or landmark if you do not want to share location access.</p>
                        </div>
                      </div>

                      <Input
                        label="Your area"
                        value={manualLocation}
                        onChange={(event: ChangeEvent<HTMLInputElement>) => setManualLocation(event.target.value)}
                        placeholder="Your area, e.g. BTM Layout"
                        leftIcon={<Navigation2 size={16} />}
                      />
                    </div>

                    <div className="space-y-3">
                      <Button
                        variant="secondary"
                        onClick={resolveManualLocation}
                        disabled={busy || !cityRequired}
                        leftIcon={busy ? <Clock3 size={16} className="animate-spin" /> : <Search size={16} />}
                      >
                        Find Nearest Boarding Point
                      </Button>
                      {hasResolvedLocation ? (
                        <div className="rounded-xl bg-slate-100 px-3 py-2 text-sm text-slate-700">
                          Location selected: {userLocation?.label ?? 'current selection'}
                        </div>
                      ) : null}
                    </div>
                  </div>
                </Card>
              </div>

              {busy ? (
                <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
                  <LoadingSpinner label="Resolving location..." />
                </div>
              ) : null}

              <Button onClick={onFindNearest} disabled={busy || !hasResolvedLocation}>
                Continue to results
              </Button>
            </div>
          </Card>

          <Card>
            <p className="text-sm font-semibold text-slate-950">What happens next</p>
            <ul className="mt-4 space-y-3 text-sm leading-6 text-slate-600">
              <li>• Current location uses the browser Geolocation API.</li>
              <li>• Manual location resolves using known local areas first, then Nominatim.</li>
              <li>• City improves matching quality for both branches.</li>
              <li>• After location is resolved, BoardEasy ranks the nearest boarding points.</li>
            </ul>
            <div className="mt-6 rounded-2xl border border-dashed border-slate-200 bg-white p-4 text-sm text-slate-600">
              {hasResolvedLocation ? (
                <>
                  <p className="font-medium text-slate-900">Selected location</p>
                  <p className="mt-1">{userLocation?.label ?? 'Location ready'}</p>
                </>
              ) : (
                <p>Choose current location or enter a manual area to continue.</p>
              )}
            </div>
          </Card>
        </div>
      </div>
    </section>
  );
}

import { useMemo } from 'react';
import { CheckCircle2, Plus, Trash2, AlertCircle } from 'lucide-react';
import { Badge, Button, Card, ErrorMessage, Input } from '@/components/ui';
import type { BoardingPoint } from '@/types/appFlow';

interface ReviewStepProps {
  boardingPoints: BoardingPoint[];
  error: string | null;
  onAddPoint: () => void;
  onChangePoint: (id: string, name: string) => void;
  onRemovePoint: (id: string) => void;
  onContinue: () => void;
  onBack: () => void;
}

function normalize(value: string) {
  return value.toLowerCase().replace(/\s+/g, ' ').trim();
}

export function ReviewStep({
  boardingPoints,
  error,
  onAddPoint,
  onChangePoint,
  onRemovePoint,
  onContinue,
  onBack,
}: ReviewStepProps) {
  const validation = useMemo(() => {
    const counts = new Map<string, number>();

    boardingPoints.forEach((point) => {
      const normalized = normalize(point.name);
      if (!normalized) return;
      counts.set(normalized, (counts.get(normalized) ?? 0) + 1);
    });

    const rowErrors = new Map<string, string>();
    let validCount = 0;

    boardingPoints.forEach((point) => {
      const trimmed = point.name.trim();
      const normalized = normalize(trimmed);

      if (!trimmed) {
        rowErrors.set(point.id, 'Boarding point cannot be empty.');
        return;
      }

      if (trimmed.length < 3) {
        rowErrors.set(point.id, 'Boarding point is too short.');
        return;
      }

      if ((counts.get(normalized) ?? 0) > 1) {
        rowErrors.set(point.id, 'Duplicate boarding point detected.');
        return;
      }

      validCount += 1;
    });

    return { rowErrors, validCount };
  }, [boardingPoints]);

  const hasValidPoints = validation.validCount > 0;

  return (
    <section className="py-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-[1.08fr_0.92fr]">
          <Card>
            <div className="flex items-start justify-between gap-4">
              <div>
                <Badge tone="brand">Step 3</Badge>
                <h2 className="mt-3 text-2xl font-semibold text-slate-950">Review boarding points</h2>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  Edit the extracted boarding points. The raw OCR text is hidden in this mobile version.
                </p>
              </div>
              <Badge tone={hasValidPoints ? 'success' : 'warning'}>{validation.validCount} valid</Badge>
            </div>

            {error ? (
              <div className="mt-6">
                <ErrorMessage description={error} />
              </div>
            ) : null}

            <div className="mt-6 space-y-4">
              {boardingPoints.length > 0 ? (
                boardingPoints.map((point, index) => {
                  const rowError = validation.rowErrors.get(point.id);

                  return (
                    <Card key={point.id} className="bg-slate-50" padding>
                      <div className="flex items-start gap-3 sm:items-center sm:justify-between">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-500 text-sm font-semibold text-white">
                            {index + 1}
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-slate-950">Boarding point {index + 1}</p>
                            <p className="text-xs text-slate-500">Edit, delete, or add more points as needed</p>
                          </div>
                        </div>
                        <button
                          className="inline-flex items-center gap-2 text-sm font-medium text-red-600 transition hover:text-red-700"
                          type="button"
                          onClick={() => onRemovePoint(point.id)}
                        >
                          <Trash2 size={16} /> Delete
                        </button>
                      </div>

                      <div className="mt-4">
                        <Input
                          label="Boarding point name"
                          value={point.name}
                          onChange={(event) => onChangePoint(point.id, event.target.value)}
                          placeholder="Type the boarding point name"
                          error={rowError}
                        />
                      </div>
                    </Card>
                  );
                })
              ) : (
                <Card className="bg-slate-50">
                  <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <AlertCircle size={18} className="text-amber-600" />
                        <p className="font-semibold text-slate-950">No boarding points extracted</p>
                      </div>
                      <p className="text-sm leading-6 text-slate-600">
                        Add one manually or return to upload a clearer screenshot.
                      </p>
                    </div>
                    <Button variant="secondary" leftIcon={<Plus size={16} />} onClick={onAddPoint}>
                      + Add Boarding Point
                    </Button>
                  </div>
                </Card>
              )}
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <Button variant="secondary" leftIcon={<Plus size={16} />} onClick={onAddPoint}>
                + Add Boarding Point
              </Button>
              <Button variant="ghost" onClick={onBack}>
                Back to Upload
              </Button>
              <Button onClick={onContinue} disabled={!hasValidPoints}>
                Continue to Location
              </Button>
            </div>
          </Card>

            <Card>
            <div className="mt-6 rounded-2xl border border-dashed border-slate-200 bg-white p-4">
              <div className="flex items-center gap-2 text-sm font-medium text-slate-900">
                <CheckCircle2 size={16} className="text-emerald-600" /> Validation rules
              </div>
              <ul className="mt-3 space-y-2 text-sm leading-6 text-slate-600">
                  <li>• At least one valid boarding point is required.</li>
                  <li>• Empty entries are flagged inline.</li>
                  <li>• Duplicate boarding points are detected automatically.</li>
              </ul>
            </div>
          </Card>
        </div>
      </div>
    </section>
  );
}

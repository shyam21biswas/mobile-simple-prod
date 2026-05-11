import { useId, useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  ClipboardPaste,
  CloudUpload,
  FileText,
  ImageIcon,
  Loader2,
  Trash2,
  Wand2,
} from 'lucide-react';
import { Badge, Button, Card, ErrorMessage, LoadingSpinner, ProgressBar } from '@/components/ui';

const demoScreenshotRows = [
  { time: '17:00', title: 'Kalasipalyam - Chamarajpet (Bharat Petrol Pump)', subtitle: 'Kalasipalyam-Charamjeet Bharat Petrol Pump' },
  { time: '17:35', title: 'Majestic (Near Vinayaka Temple)', subtitle: 'Amar Hotel, Siddhivinayak Ganesh Temple, Majestic' },
  { time: '17:55', title: 'Yeshwanthpur', subtitle: 'Near Govardhan Theatre' },
  { time: '18:05', title: 'Goraguntepalya', subtitle: 'Infront of People Tree Hospital' },
  { time: '18:25', title: 'Parle Toll', subtitle: '' },
];

interface UploadStepProps {
  isLoading: boolean;
  ocrProgress: number;
  error: string | null;
  uploadedImageUrl: string | null;
  uploadedImageName: string | null;
  onFileUpload: (file: File) => void | Promise<void>;
  onPasteImage: () => void | Promise<void>;
  onRemoveImage: () => void;
  onExtract: () => void | Promise<void>;
}

export function UploadStep({
  isLoading,
  ocrProgress,
  error,
  uploadedImageUrl,
  uploadedImageName,
  onFileUpload,
  onPasteImage,
  onRemoveImage,
  onExtract,
}: UploadStepProps) {
  const fileInputId = useId();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const openFilePicker = () => {
    fileInputRef.current?.click();
  };

  return (
    <section className="py-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-[1.08fr_0.92fr]">
          <Card>
            <div className="flex items-start justify-between gap-3">
              <div>
                <Badge tone="brand">Step 2</Badge>
                <h2 className="mt-3 text-2xl font-semibold text-slate-950">Upload a bus screenshot</h2>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  Upload, paste, or drag a screenshot. Then tap Extract Boarding Points to continue.
                </p>
              </div>
              {isLoading ? <LoadingSpinner label={`Reading screenshot... ${ocrProgress}%`} /> : null}
            </div>

            <motion.div
              onDragOver={(event: DragEvent<HTMLDivElement>) => {
                event.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(event: DragEvent<HTMLDivElement>) => {
                event.preventDefault();
                setIsDragging(false);
                const droppedFile = event.dataTransfer.files?.[0];
                if (droppedFile) {
                  void onFileUpload(droppedFile);
                }
              }}
              className={[
                'mt-6 rounded-3xl border border-dashed bg-white p-5 shadow-soft transition-all sm:p-6',
                isDragging ? 'border-brand-500 bg-brand-50/60' : 'border-slate-200',
              ].join(' ')}
            >
              <input
                ref={fileInputRef}
                id={fileInputId}
                type="file"
                accept="image/png,image/jpeg,image/jpg,image/webp"
                className="hidden"
                  onChange={(event: ChangeEvent<HTMLInputElement>) => {
                  const selectedFile = event.target.files?.[0];
                  if (selectedFile) {
                    void onFileUpload(selectedFile);
                  }
                }}
              />

              <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                <div className="space-y-3">
                  <div className="flex items-start gap-4">
                    <div className="rounded-2xl bg-brand-50 p-3 text-brand-700">
                      <CloudUpload size={20} />
                    </div>
                    <div>
                      <p className="text-base font-semibold text-slate-950">Drop your screenshot here</p>
                      <p className="mt-1 text-sm leading-6 text-slate-600">
                        PNG, JPG, JPEG, or WEBP supported. You can also paste an image from the clipboard.
                      </p>
                    </div>
                  </div>

                  <p className="text-sm text-slate-500">Your screenshot is parsed locally before any configured fallback is used.</p>
                </div>

                <div className="flex flex-wrap gap-3">
                  <Button variant="secondary" leftIcon={<CloudUpload size={16} />} onClick={openFilePicker} type="button" disabled={isLoading}>
                    Browse image
                  </Button>
                  <Button variant="ghost" leftIcon={<ClipboardPaste size={16} />} onClick={onPasteImage} type="button" disabled={isLoading}>
                    Paste image
                  </Button>
                </div>
              </div>

              <div className="mt-5 rounded-2xl border border-brand-100 bg-brand-50/60 p-4">
                <p className="text-sm font-semibold text-slate-950">Ready to extract?</p>
                <p className="mt-1 text-sm leading-6 text-slate-600">
                  Upload the screenshot first, then tap the main action below. The next screen only shows boarding points, not raw OCR text.
                </p>
                <div className="mt-4 flex flex-wrap gap-3">
                  <Button
                    onClick={onExtract}
                    disabled={!uploadedImageUrl || isLoading}
                    leftIcon={isLoading ? <Loader2 size={16} className="animate-spin" /> : <Wand2 size={16} />}
                  >
                    Extract Boarding Points
                  </Button>
                  <Button variant="secondary" onClick={onPasteImage} type="button" disabled={isLoading}>
                    Paste another image
                  </Button>
                </div>
              </div>

              {isLoading ? <ProgressBar className="mt-5" value={ocrProgress} label="OCR progress" /> : null}

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-slate-50 px-4 py-3 text-sm text-slate-600">
                <span className="flex items-center gap-2">
                  <AlertCircle size={16} className="text-brand-600" />
                  Accepted file types: PNG, JPG, JPEG, WEBP
                </span>
                <Button variant="ghost" size="sm" onClick={onPasteImage} type="button" disabled={isLoading}>
                  Paste from clipboard
                </Button>
              </div>
            </motion.div>

            {error ? (
              <div className="mt-6">
                <ErrorMessage description={error} />
              </div>
            ) : null}

            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              <Card className="bg-slate-50" padding>
                <div className="flex items-center gap-3">
                  <ImageIcon className="text-brand-600" size={18} />
                  <div>
                    <p className="text-sm font-medium text-slate-900">Image preview</p>
                    <p className="text-xs text-slate-500">Shown as soon as the file is selected</p>
                  </div>
                </div>
              </Card>
              <Card className="bg-slate-50" padding>
                <div className="flex items-center gap-3">
                  <Wand2 className="text-emerald-600" size={18} />
                  <div>
                    <p className="text-sm font-medium text-slate-900">Extract boarding points</p>
                    <p className="text-xs text-slate-500">OCR parser with optional AI fallback</p>
                  </div>
                </div>
              </Card>
              <Card className="bg-slate-50" padding>
                <div className="flex items-center gap-3">
                  <FileText className="text-amber-600" size={18} />
                  <div>
                    <p className="text-sm font-medium text-slate-900">Clean review</p>
                    <p className="text-xs text-slate-500">Only the boarding points are shown next</p>
                  </div>
                </div>
              </Card>
            </div>
          </Card>

          <div className="space-y-6">
            <Card className="overflow-hidden" padding={false}>
              <div className="border-b border-slate-200 px-5 py-4">
                <p className="text-sm font-semibold text-slate-950">Uploaded screenshot preview</p>
                <p className="text-xs text-slate-500">Preview updates immediately after upload</p>
              </div>
              <div className="bg-slate-950 p-4">
                {uploadedImageUrl ? (
                  <motion.img
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    src={uploadedImageUrl}
                    alt="Uploaded boarding points screenshot"
                    className="h-72 w-full rounded-2xl object-cover shadow-soft"
                  />
                ) : (
                  <div className="flex h-72 items-center justify-center rounded-2xl border border-white/10 bg-gradient-to-br from-slate-800 via-slate-900 to-slate-950 p-4 text-slate-200 shadow-soft">
                    <div className="w-full max-w-md rounded-3xl border border-white/10 bg-white/10 p-4 backdrop-blur-sm">
                      <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-3">
                        <div>
                          <p className="text-xs uppercase tracking-[0.25em] text-brand-200">Demo screenshot</p>
                          <p className="mt-1 text-base font-semibold text-white">Select boarding & dropping points</p>
                          <p className="text-sm text-slate-300">Bangalore → Pune</p>
                        </div>
                        <Badge tone="success">Sample</Badge>
                      </div>

                      <div className="mt-4 grid grid-cols-2 border-b border-white/10 text-center text-sm">
                        <div className="border-b-2 border-red-400 pb-2 font-semibold text-white">Boarding points</div>
                        <div className="pb-2 text-slate-300">Dropping points</div>
                      </div>

                      <div className="mt-4 space-y-3">
                        {demoScreenshotRows.map((row, index) => (
                          <div key={row.title} className="flex items-start justify-between gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                            <div className="flex items-start gap-3">
                              <div className="text-sm font-semibold text-white">{row.time}</div>
                              <div>
                                <p className="text-sm font-semibold text-white">{row.title}</p>
                                {row.subtitle ? <p className="mt-1 text-xs text-slate-300">{row.subtitle}</p> : null}
                              </div>
                            </div>
                            <div className="mt-1 h-7 w-7 rounded-full border-2 border-slate-300/70" />
                          </div>
                        ))}
                      </div>

                      <p className="mt-4 text-xs leading-5 text-slate-300">
                        Upload screenshots like this and BoardEasy will extract the boarding points automatically.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </Card>

            {uploadedImageUrl ? (
              <Card>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-950">Selected image</p>
                    <p className="mt-1 text-sm text-slate-600">{uploadedImageName ?? 'Screenshot uploaded'}</p>
                  </div>
                  <Button variant="ghost" size="sm" leftIcon={<Trash2 size={16} />} onClick={onRemoveImage} type="button" disabled={isLoading}>
                    Remove image
                  </Button>
                </div>

                <div className="mt-4 rounded-2xl bg-slate-50 p-4">
                  <p className="text-sm font-medium text-slate-900">Ready to extract boarding points</p>
                  <p className="mt-1 text-sm leading-6 text-slate-600">The extract button is already visible above, so you do not need to scroll.</p>
                </div>
              </Card>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}

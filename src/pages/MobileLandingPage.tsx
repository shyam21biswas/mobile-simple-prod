import { ArrowRight, MapPin, Navigation2, Sparkles, Upload } from 'lucide-react';
import { Badge, Button, Card } from '@/components/ui';
import { Container } from '@/components/layout/Container';

interface MobileLandingPageProps {
  onUploadScreenshot: () => void;
  onTryDemo: () => void;
}

const quickSteps = [
  {
    title: 'Upload or paste',
    description: 'Add a booking screenshot from your phone gallery or clipboard.',
    icon: Upload,
  },
  {
    title: 'Confirm your location',
    description: 'Use current location or type a nearby landmark manually.',
    icon: MapPin,
  },
  {
    title: 'See the nearest stop',
    description: 'BoardEasy ranks the boarding points and shows the best choice first.',
    icon: Navigation2,
  },
];

export function MobileLandingPage({ onUploadScreenshot, onTryDemo }: MobileLandingPageProps) {
  return (
    <main className="bg-white pb-24">
      <Container className="space-y-6 py-6 sm:py-8">
        <div className="inline-flex items-center gap-2 rounded-full border border-brand-100 bg-white px-4 py-2 text-sm font-medium text-brand-700 shadow-soft">
          <Sparkles size={16} />
          Mobile-first boarding point finder
        </div>

        <section className="space-y-4">
          <h1 className="max-w-2xl text-4xl font-semibold tracking-tight text-slate-950 sm:text-5xl">
            Find the nearest boarding point on your phone.
          </h1>
          <p className="max-w-2xl text-base leading-7 text-slate-600 sm:text-lg">
            Upload a screenshot, review the extracted stops, add your location, and get the closest boarding point without extra steps.
          </p>

          <div className="flex flex-col gap-3 sm:flex-row">
            <Button size="lg" rightIcon={<ArrowRight size={18} />} onClick={onUploadScreenshot}>
              Upload Screenshot
            </Button>
            <Button variant="secondary" size="lg" onClick={onTryDemo}>
              Try Demo
            </Button>
          </div>
        </section>

        <section className="grid gap-3">
          {quickSteps.map((step, index) => {
            const Icon = step.icon;

            return (
              <Card key={step.title} hover className="bg-white">
                <div className="flex items-start gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-700">
                    <Icon size={18} />
                  </div>
                  <div className="space-y-1">
                    <Badge tone="brand">Step {index + 1}</Badge>
                    <h2 className="text-lg font-semibold text-slate-950">{step.title}</h2>
                    <p className="text-sm leading-6 text-slate-600">{step.description}</p>
                  </div>
                </div>
              </Card>
            );
          })}
        </section>

        <Card className="border-brand-100 bg-brand-50/60" hover>
          <div className="space-y-2">
            <Badge tone="success">What you get</Badge>
            <p className="text-base font-semibold text-slate-950">A short, mobile-friendly flow with only the required actions.</p>
            <p className="text-sm leading-6 text-slate-600">
              This version keeps the important parts only: upload, review, location, and nearest boarding point results.
            </p>
          </div>
        </Card>
      </Container>

      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-slate-200 bg-white/95 px-4 py-3 backdrop-blur-xl sm:hidden">
        <div className="mx-auto flex max-w-7xl gap-3">
          <Button className="flex-1" size="lg" onClick={onUploadScreenshot}>
            Upload
          </Button>
          <Button variant="secondary" className="flex-1" size="lg" onClick={onTryDemo}>
            Demo
          </Button>
        </div>
      </div>
    </main>
  );
}
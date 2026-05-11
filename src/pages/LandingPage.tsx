import { motion } from 'framer-motion';
import {
  ArrowRight,
  BadgeInfo,
  Clock3,
  Layers3,
  MapPin,
  Navigation2,
  Route,
  ScanSearch,
  Sparkles,
  Users,
  Upload,
} from 'lucide-react';
import { Badge, Button, Card, ProgressBar, Stepper } from '@/components/ui';
import { Container } from '@/components/layout/Container';

interface LandingPageProps {
  onUploadScreenshot: () => void;
  onTryDemo: () => void;
}

const steps = [
  { title: 'Upload screenshot', description: 'Paste or upload a bus booking screenshot.' },
  { title: 'Review extracted points', description: 'Clean and edit OCR output before ranking.' },
  { title: 'Select your location', description: 'Use current location or manual coordinates.' },
  { title: 'Get nearest boarding point', description: 'See ranked results and the map recommendation.' },
];

const highlights = [
  {
    title: 'OCR extraction',
    description: 'Extract boarding-point names directly from screenshots with progress feedback.',
    icon: ScanSearch,
  },
  {
    title: 'Local-first geocoding',
    description: 'Match against a curated boarding-point dataset before falling back to Nominatim.',
    icon: Route,
  },
  {
    title: 'Distance ranking',
    description: 'Rank all resolved stops by proximity using the Haversine formula.',
    icon: Navigation2,
  },
  {
    title: 'Startup-grade UI',
    description: 'A polished, mobile-first interface built with reusable design-system primitives.',
    icon: Layers3,
  },
];

const painPoints = [
  {
    title: 'Manual Google Maps lookup',
    description: 'Users copy every boarding point one by one and compare them manually.',
    icon: Clock3,
  },
  {
    title: 'Context switching',
    description: 'They leave the booking flow repeatedly, which slows down checkout on mobile.',
    icon: Users,
  },
  {
    title: 'Low confidence',
    description: 'Screenshots often contain noisy OCR text, misspellings, or ambiguous stop names.',
    icon: BadgeInfo,
  },
];

export function LandingPage({ onUploadScreenshot, onTryDemo }: LandingPageProps) {
  return (
    <main className="bg-white">
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-hero-grid" />
        <Container className="relative grid gap-12 py-14 lg:grid-cols-[1.02fr_0.98fr] lg:items-center lg:py-20">
          <div className="space-y-8">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="inline-flex items-center gap-2 rounded-full border border-brand-100 bg-white px-4 py-2 text-sm font-medium text-brand-700 shadow-soft"
            >
              <Sparkles size={16} />
              BoardEasy helps travelers choose the closest boarding point faster
            </motion.div>

            <div className="space-y-5">
              <motion.h1
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.05 }}
                className="max-w-3xl text-4xl font-semibold tracking-tight text-slate-950 sm:text-5xl lg:text-[4rem] lg:leading-[1.02]"
              >
                Find Your Nearest Bus Boarding Point Instantly
              </motion.h1>
              <motion.p
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.1 }}
                className="max-w-2xl text-base leading-7 text-slate-600 sm:text-lg"
              >
                Upload a bus booking screenshot, extract boarding points automatically, and see the nearest pickup point on a map.
              </motion.p>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.15 }}
              className="flex flex-col gap-3 sm:flex-row"
            >
              <Button size="lg" rightIcon={<ArrowRight size={18} />} onClick={onUploadScreenshot}>
                Upload Screenshot
              </Button>
              <Button variant="secondary" size="lg" leftIcon={<Sparkles size={18} />} onClick={onTryDemo}>
                Try Demo
              </Button>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.2 }}
              className="grid gap-3 sm:grid-cols-3"
            >
              {[
                { value: '10 sec', label: 'to shortlist a stop' },
                { value: 'Local-first', label: 'geocoding strategy' },
                { value: 'Mobile-ready', label: 'startup-style layout' },
              ].map((item) => (
                <Card key={item.label} hover className="bg-white">
                  <p className="text-2xl font-semibold tracking-tight text-slate-950">{item.value}</p>
                  <p className="mt-2 text-sm leading-6 text-slate-600">{item.label}</p>
                </Card>
              ))}
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1 }}
            className="relative"
          >
            <div className="absolute -left-6 top-16 hidden h-28 w-28 rounded-full bg-brand-200/50 blur-3xl lg:block" />
            <div className="absolute -right-4 bottom-8 hidden h-24 w-24 rounded-full bg-emerald-200/50 blur-3xl lg:block" />

            <Card className="relative overflow-hidden border-brand-100 bg-white shadow-glow" padding={false} hover>
              <div className="border-b border-slate-200 px-5 py-4 sm:px-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-slate-950">BoardEasy preview</p>
                    <p className="text-xs text-slate-500">Screenshot, map, and ranking in one place</p>
                  </div>
                  <Badge tone="success">Recommended</Badge>
                </div>
              </div>

              <div className="grid gap-4 p-5 sm:p-6">
                <div className="grid gap-4 rounded-2xl bg-slate-50 p-4 sm:grid-cols-[1.08fr_0.92fr]">
                  <div className="space-y-4">
                    <div className="rounded-2xl bg-white p-4 shadow-sm">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-semibold text-slate-900">Uploaded screenshot</p>
                          <p className="text-xs text-slate-500">OCR extraction progress</p>
                        </div>
                        <Upload className="text-brand-600" size={18} />
                      </div>
                      <ProgressBar className="mt-4" value={72} label="OCR progress" />
                      <div className="mt-4 rounded-2xl border border-dashed border-brand-200 bg-brand-50 p-3 text-sm text-slate-700">
                        Hitech City Metro Station, Madhapur Junction, Gachibowli Flyover, JNTU Bus Stop
                      </div>
                    </div>

                    <div className="rounded-2xl bg-white p-4 shadow-sm">
                      <p className="text-sm font-semibold text-slate-900">Extracted boarding points</p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {['Hitech City Metro Station', 'Madhapur Junction', 'Gachibowli Flyover', 'JNTU Bus Stop'].map((point, index) => (
                          <Badge key={point} tone={index === 0 ? 'success' : 'default'}>
                            {point}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4 rounded-2xl bg-slate-950 p-4 text-white">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-semibold">Map markers</p>
                        <p className="text-xs text-slate-400">Nearest stop highlighted</p>
                      </div>
                      <MapPin size={18} className="text-brand-300" />
                    </div>
                    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-800 to-slate-900 p-4 shadow-soft">
                      <div className="grid h-44 place-items-center rounded-xl border border-white/10 bg-white/5">
                        <div className="relative h-28 w-28 rounded-full border border-brand-300/30 bg-brand-500/10">
                          <div className="absolute left-4 top-4 h-4 w-4 rounded-full bg-brand-500 shadow-lg shadow-brand-500/40" />
                          <div className="absolute right-5 top-10 h-3 w-3 rounded-full bg-emerald-400 shadow-lg shadow-emerald-400/40" />
                          <div className="absolute bottom-5 left-10 h-5 w-5 rounded-full bg-amber-400 shadow-lg shadow-amber-400/40" />
                          <div className="absolute inset-0 flex items-center justify-center">
                            <div className="h-10 w-10 rounded-full bg-white/95 shadow-lg shadow-black/20" />
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="rounded-2xl bg-white/10 p-3">
                      <p className="text-xs uppercase tracking-wide text-slate-400">Recommended nearest point</p>
                      <p className="mt-1 text-sm font-semibold text-white">Hitech City Metro Station</p>
                      <p className="text-xs text-slate-300">1.2 km from your location</p>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          </motion.div>
        </Container>
      </section>

      <section className="border-y border-slate-200 bg-white py-16">
        <Container className="grid gap-8 lg:grid-cols-[0.94fr_1.06fr] lg:items-start">
          <div className="space-y-4">
            <Badge tone="danger">Problem</Badge>
            <h2 className="text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">Users should not have to search each boarding point manually.</h2>
            <p className="max-w-xl text-base leading-7 text-slate-600">
              Today, people copy each boarding point into Google Maps one by one, compare distances in another tab, and return to the bus booking app with guesswork instead of clarity.
            </p>
          </div>

          <div className="grid gap-4">
            {painPoints.map((item) => {
              const Icon = item.icon;

              return (
                <Card key={item.title} className="flex items-start gap-4" hover>
                  <div className="rounded-2xl bg-red-50 p-3 text-red-700">
                    <Icon size={18} />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-slate-950">{item.title}</h3>
                    <p className="mt-1 text-sm leading-6 text-slate-600">{item.description}</p>
                  </div>
                </Card>
              );
            })}
          </div>
        </Container>
      </section>

      <section className="bg-white py-16">
        <Container className="grid gap-8 lg:grid-cols-[1.06fr_0.94fr] lg:items-start">
          <div className="grid gap-4">
            {[
              {
                title: 'Upload a screenshot',
                description: 'Users paste or upload a booking screenshot and BoardEasy starts extraction immediately.',
              },
              {
                title: 'Extract and clean text',
                description: 'OCR output is cleaned into editable boarding-point candidates with duplicates removed.',
              },
              {
                title: 'Geo-resolve stops',
                description: 'Boarding points are matched against a local dataset first, then Nominatim if required.',
              },
              {
                title: 'Rank by proximity',
                description: 'A ranked list and map show the best boarding point in one decision view.',
              },
            ].map((item, index) => (
              <Card key={item.title} className="flex items-start gap-4" hover>
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-brand-600 text-white">
                  {index + 1}
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-slate-950">{item.title}</h3>
                  <p className="mt-1 text-sm leading-6 text-slate-600">{item.description}</p>
                </div>
              </Card>
            ))}
          </div>

          <div className="space-y-4">
            <Badge tone="brand">Solution</Badge>
            <h2 className="text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">BoardEasy extracts and maps boarding points together.</h2>
            <p className="max-w-xl text-base leading-7 text-slate-600">
              The app turns a noisy screenshot into a clean shortlist, asks for location context, geocodes every stop, and recommends the nearest practical pickup point.
            </p>
          </div>
        </Container>
      </section>

      <section className="bg-slate-50 py-16">
        <Container>
          <div className="mb-8 space-y-3">
            <Badge tone="brand">How it works</Badge>
            <h2 className="text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">A short flow that keeps the user moving.</h2>
          </div>
          <Stepper activeStep={2} steps={steps} className="grid-cols-1 sm:grid-cols-2 xl:grid-cols-4" />
        </Container>
      </section>

      <section className="bg-white py-16">
        <Container>
          <div className="mb-8 space-y-3">
            <Badge tone="success">Feature cards</Badge>
            <h2 className="text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">Startup-quality product thinking in every screen.</h2>
          </div>
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            {highlights.map((item) => {
              const Icon = item.icon;

              return (
                <Card key={item.title} hover>
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-700">
                    <Icon size={20} />
                  </div>
                  <h3 className="mt-5 text-xl font-semibold text-slate-950">{item.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600">{item.description}</p>
                </Card>
              );
            })}
          </div>
        </Container>
      </section>

      <section className="bg-white py-16">
        <Container className="grid gap-8 rounded-[2rem] border border-slate-200 bg-slate-50 px-6 py-8 shadow-soft lg:grid-cols-[1fr_auto] lg:items-center lg:px-10 lg:py-10">
          <div className="space-y-3">
            <Badge tone="brand">Demo CTA</Badge>
            <h2 className="text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">See the full flow in one click.</h2>
            <p className="max-w-2xl text-sm leading-7 text-slate-600 sm:text-base">
              Try the demo to see OCR extraction, review, location selection, local-first geocoding, and nearest-point ranking without preparing your own screenshot.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button size="lg" onClick={onTryDemo} rightIcon={<ArrowRight size={18} />}>
              Try Demo
            </Button>
            <Button variant="secondary" size="lg" onClick={onUploadScreenshot}>
              Upload Screenshot
            </Button>
          </div>
        </Container>
      </section>

      <footer className="border-t border-slate-200 bg-white py-8">
        <Container className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-slate-950">BoardEasy</p>
            <p className="mt-1 text-sm text-slate-500">Find the nearest bus boarding point from a screenshot.</p>
          </div>
          <p className="text-sm text-slate-500">Frontend-only MVP scaffold, ready for backend expansion.</p>
        </Container>
      </footer>
    </main>
  );
}

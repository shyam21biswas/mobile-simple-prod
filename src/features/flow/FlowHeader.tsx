import { ArrowLeft, RotateCcw } from 'lucide-react';
import { Badge, Button, Card, Stepper } from '@/components/ui';
import type { AppStep } from '@/types/appFlow';

const stepMeta: Array<{ title: string; description: string }> = [
  { title: 'Landing', description: 'Learn the product' },
  { title: 'Upload', description: 'OCR the screenshot' },
  { title: 'Review', description: 'Edit extracted points' },
  { title: 'Location', description: 'Set your position' },
  { title: 'Results', description: 'Rank and map stops' },
];

interface FlowHeaderProps {
  currentStep: AppStep;
  currentStepIndex: number;
  onBack: () => void;
  onStartOver: () => void;
}

export function FlowHeader({ currentStepIndex, onBack, onStartOver }: FlowHeaderProps) {
  return (
    <div className="border-b border-slate-200 bg-white/95 backdrop-blur-xl">
      <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Badge tone="brand">Product flow</Badge>
              <span className="text-sm text-slate-500">BoardEasy MVP</span>
            </div>
            <p className="text-base font-semibold tracking-tight text-slate-950 sm:text-lg">Step-based boarding-point finder</p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Button variant="secondary" leftIcon={<ArrowLeft size={16} />} onClick={onBack}>
              Back
            </Button>
            <Button variant="ghost" leftIcon={<RotateCcw size={16} />} onClick={onStartOver}>
              Start over
            </Button>
          </div>
        </div>

        <div className="mt-4">
          <Stepper activeStep={currentStepIndex} steps={stepMeta} className="xl:grid-cols-5" />
        </div>
      </div>
    </div>
  );
}
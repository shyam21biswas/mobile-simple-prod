import { motion } from 'framer-motion';
import { Check } from 'lucide-react';
import { cn } from '@/utils/cn';

export interface StepperStep {
  title: string;
  description?: string;
}

interface StepperProps {
  steps: StepperStep[];
  activeStep: number;
  className?: string;
}

export function Stepper({ steps, activeStep, className }: StepperProps) {
  return (
    <ol className={cn('flex gap-2 overflow-x-auto pb-1 sm:grid sm:grid-cols-2 lg:grid-cols-4', className)}>
      {steps.map((step, index) => {
        const isComplete = index < activeStep;
        const isActive = index === activeStep;

        return (
          <li key={step.title} className="relative min-w-[96px] flex-1 sm:min-w-0">
            <div
              className={cn(
                'flex h-full items-center gap-2 rounded-[1.1rem] border px-3 py-2.5 transition-all sm:items-start sm:gap-3 sm:p-4',
                isActive ? 'border-brand-200 bg-brand-50 shadow-glow' : 'border-slate-200 bg-white shadow-soft',
              )}
            >
              <motion.div
                animate={isActive ? { scale: [1, 1.05, 1] } : undefined}
                transition={{ duration: 1.8, repeat: Infinity }}
                className={cn(
                  'flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold sm:mt-0.5 sm:h-9 sm:w-9 sm:text-sm',
                  isComplete
                    ? 'bg-emerald-500 text-white'
                    : isActive
                      ? 'bg-brand-600 text-white'
                      : 'bg-slate-100 text-slate-500',
                )}
              >
                {isComplete ? <Check size={14} className="sm:hidden" /> : index + 1}
                {isComplete ? <Check size={16} className="hidden sm:block" /> : null}
              </motion.div>
              <div>
                <p className="text-sm font-semibold text-slate-900 sm:text-base">{step.title}</p>
                {step.description ? <p className="mt-1 hidden text-sm leading-6 text-slate-600 sm:block">{step.description}</p> : null}
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

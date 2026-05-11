import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/utils/cn';

const badgeStyles = {
  default: 'bg-slate-100 text-slate-700',
  brand: 'bg-brand-50 text-brand-700 ring-1 ring-inset ring-brand-100',
  success: 'bg-emerald-50 text-emerald-700',
  warning: 'bg-amber-50 text-amber-700',
  danger: 'bg-red-50 text-red-700',
};

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: keyof typeof badgeStyles;
  className?: string;
  children?: ReactNode;
}

export function Badge({ className, tone = 'default', ...props }: BadgeProps) {
  return (
    <span
      className={cn('inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold tracking-tight', badgeStyles[tone], className)}
      {...props}
    />
  );
}

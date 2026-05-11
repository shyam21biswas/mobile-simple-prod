import type { ReactNode } from 'react';
import { cn } from '@/utils/cn';

interface InputProps {
  label?: string;
  hint?: string;
  error?: string;
  leftIcon?: ReactNode;
  rightSlot?: ReactNode;
  className?: string;
  id?: string;
  value?: string | number | readonly string[];
  defaultValue?: string | number | readonly string[];
  onChange?: (event: any) => void;
  placeholder?: string;
  disabled?: boolean;
  type?: string;
  name?: string;
  autoComplete?: string;
  required?: boolean;
  readOnly?: boolean;
  maxLength?: number;
  minLength?: number;
  min?: string | number;
  max?: string | number;
  step?: string | number;
  inputMode?: 'none' | 'text' | 'tel' | 'url' | 'email' | 'numeric' | 'decimal' | 'search';
  [key: string]: unknown;
}

export function Input({ label, hint, error, leftIcon, rightSlot, className, id, ...props }: InputProps) {
  const inputId = id ?? label?.toLowerCase().replace(/\s+/g, '-');
  const inputProps = props as Record<string, unknown>;

  return (
    <label className="block space-y-2" htmlFor={inputId}>
      {label ? <span className="text-sm font-medium text-slate-700">{label}</span> : null}
      <div
        className={cn(
          'flex items-center gap-2 rounded-xl border bg-white px-3 py-2.5 shadow-sm transition focus-within:border-brand-500 focus-within:ring-2 focus-within:ring-brand-100',
          error ? 'border-red-300' : 'border-slate-200',
          className,
        )}
      >
        {leftIcon ? <span className="text-slate-400">{leftIcon}</span> : null}
        <input
          id={inputId}
          className="w-full bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400"
          {...inputProps}
        />
        {rightSlot ? <span>{rightSlot}</span> : null}
      </div>
      {error ? <p className="text-sm text-red-600">{error}</p> : hint ? <p className="text-sm text-slate-500">{hint}</p> : null}
    </label>
  );
}

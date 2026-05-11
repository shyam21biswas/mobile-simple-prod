import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';

interface LoadingSpinnerProps {
  label?: string;
  size?: 'sm' | 'md' | 'lg';
}

export function LoadingSpinner({ label = 'Loading', size = 'md' }: LoadingSpinnerProps) {
  const iconSize = size === 'sm' ? 16 : size === 'lg' ? 24 : 20;

  return (
    <div className="flex items-center gap-3 text-slate-600">
      <motion.span animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 0.9, ease: 'linear' }}>
        <Loader2 size={iconSize} />
      </motion.span>
      <span className={size === 'lg' ? 'text-base font-medium' : 'text-sm'}>{label}</span>
    </div>
  );
}

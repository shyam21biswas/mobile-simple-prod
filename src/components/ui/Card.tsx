import type { HTMLAttributes, ReactNode } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/utils/cn';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  padding?: boolean;
  hover?: boolean;
  className?: string;
}

const MotionDiv = motion.div as unknown as any;

export function Card({ className, children, padding = true, hover = false, ...props }: CardProps) {
  const classes = cn(
    'rounded-[1.25rem] border border-slate-200 bg-white shadow-soft',
    padding && 'p-5 sm:p-6',
    hover && 'transition-all duration-200 hover:-translate-y-0.5 hover:shadow-glow',
    className,
  );

  if (hover) {
    return (
      <MotionDiv whileHover={{ y: -3 }} className={classes} {...props}>
        {children}
      </MotionDiv>
    );
  }

  return (
    <div className={classes} {...props}>
      {children}
    </div>
  );
}

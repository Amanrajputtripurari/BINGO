import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/utils/cn';

const badgeVariants = cva(
  'inline-flex items-center rounded-full border-2 px-2.5 py-0.5 text-xs font-bold transition-colors',
  {
    variants: {
      variant: {
        default: 'border-pink-300 bg-pink-100 text-pink-700 dark:border-pink-500/60 dark:bg-pink-950/60 dark:text-pink-200',
        success: 'border-green-300 bg-green-100 text-green-700 dark:border-green-500/60 dark:bg-green-950/60 dark:text-green-200',
        warning: 'border-amber-300 bg-amber-100 text-amber-800 dark:border-amber-500/60 dark:bg-amber-950/60 dark:text-amber-200',
        muted: 'border-slate-200 bg-slate-100 text-slate-600 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-300',
        sky: 'border-sky-300 bg-sky-100 text-sky-700 dark:border-sky-500/60 dark:bg-sky-950/60 dark:text-sky-200',
        purple: 'border-purple-300 bg-purple-100 text-purple-700 dark:border-purple-500/60 dark:bg-purple-950/60 dark:text-purple-200',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
);

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

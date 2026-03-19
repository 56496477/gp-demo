import * as React from 'react';
import { cn } from '@/lib/utils';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'secondary' | 'danger' | 'ghost';
}

export function Button({ className, variant = 'default', ...props }: ButtonProps) {
  return (
    <button
      className={cn(
        'inline-flex items-center justify-center rounded-xl border px-4 py-2 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-40',
        variant === 'default' && 'border-cyan-400/50 bg-cyan-500/15 text-cyan-100 hover:bg-cyan-500/25',
        variant === 'secondary' && 'border-slate-700 bg-slate-900 text-slate-100 hover:bg-slate-800',
        variant === 'danger' && 'border-red-500/40 bg-red-500/15 text-red-100 hover:bg-red-500/20',
        variant === 'ghost' && 'border-transparent bg-transparent text-slate-300 hover:bg-slate-800/60',
        className
      )}
      {...props}
    />
  );
}

import React from 'react';
import { cn } from '@/src/lib/utils';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'outline';
}

export const Badge: React.FC<BadgeProps> = ({ 
  className, 
  variant = 'default', 
  ...props 
}) => {
  const variants = {
    default: "bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-slate-300",
    success: "bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-400",
    warning: "bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-400",
    danger: "bg-rose-100 dark:bg-rose-900/40 text-rose-700 dark:text-rose-400",
    outline: "border border-gray-200 dark:border-slate-700 text-gray-700 dark:text-slate-300 bg-transparent"
  };

  return (
    <span
      className={cn(
        "px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider inline-flex items-center transition-colors",
        variants[variant],
        className
      )}
      {...props}
    />
  );
};


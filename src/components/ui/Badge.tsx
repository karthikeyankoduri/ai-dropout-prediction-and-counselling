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
    default: "bg-gray-100 text-gray-700",
    success: "bg-emerald-100 text-emerald-700",
    warning: "bg-amber-100 text-amber-700",
    danger: "bg-rose-100 text-rose-700",
    outline: "border border-gray-200 text-gray-700 bg-transparent"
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


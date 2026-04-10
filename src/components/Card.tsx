import React from 'react';
import { cn } from '../lib/utils';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'lowest' | 'low' | 'high' | 'highest';
  isHoverable?: boolean;
}

export const Card = ({ 
  className, 
  variant = 'default', 
  isHoverable = false,
  children, 
  ...props 
}: CardProps) => {
  const variants = {
    default: 'bg-surface-container-lowest',
    lowest: 'bg-surface-container-lowest',
    low: 'bg-surface-container-low',
    high: 'bg-surface-container-high',
    highest: 'bg-surface-container-highest',
  };

  return (
    <div
      className={cn(
        'rounded-xl border border-outline-variant/15 transition-all duration-300',
        variants[variant],
        isHoverable && 'hover:bg-surface-container-low hover:shadow-lg hover:shadow-on-surface/5 cursor-pointer',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
};

import React from 'react';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'cherry' | 'success' | 'outline' | 'muted';
}

export const Badge: React.FC<BadgeProps> = ({ className = '', variant = 'default', children, ...props }) => {
  const baseStyles = 'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border';

  const variants = {
    default: 'bg-background border-border text-foreground',
    cherry: 'bg-cherry-50 border-cherry-100 text-cherry',
    success: 'bg-emerald-50 border-emerald-200 text-emerald-800',
    outline: 'bg-transparent border-border text-muted',
    muted: 'bg-background border-transparent text-muted',
  };

  return (
    <span className={`${baseStyles} ${variants[variant]} ${className}`} {...props}>
      {children}
    </span>
  );
};

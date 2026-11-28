import React from 'react';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'gold' | 'success' | 'outline' | 'muted';
}

export const Badge: React.FC<BadgeProps> = ({ className = '', variant = 'default', children, ...props }) => {
  const baseStyles = 'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border';

  const variants = {
    default: 'bg-cream border-cream-border text-black',
    gold: 'bg-gold border-gold-dark text-black font-bold',
    success: 'bg-emerald-50 border-emerald-200 text-emerald-800',
    outline: 'bg-transparent border-cream-border text-neutral-700',
    muted: 'bg-cream border-transparent text-neutral-600',
  };

  return (
    <span className={`${baseStyles} ${variants[variant]} ${className}`} {...props}>
      {children}
    </span>
  );
};

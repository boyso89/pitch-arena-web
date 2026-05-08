import { type HTMLAttributes } from 'react';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  glow?: boolean;
}

export function Card({ glow, className = '', children, ...props }: CardProps) {
  return (
    <div
      className={`
        bg-white/5 border border-white/10 rounded-2xl backdrop-blur-sm
        ${glow ? 'shadow-lg shadow-brand/10' : ''}
        ${className}
      `}
      {...props}
    >
      {children}
    </div>
  );
}

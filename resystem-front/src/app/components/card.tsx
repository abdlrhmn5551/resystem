import { type HTMLAttributes } from 'react';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  hover?: boolean;
  variant?: 'default' | 'glass' | 'obsidian';
}

export function Card({ children, hover, variant = 'default', className = '', ...props }: CardProps) {
  const variants = {
    default: 'bg-neutral-900 border-neutral-800',
    glass: 'glass',
    obsidian: 'bg-image-obsidian border-neutral-800',
  };

  return (
    <div
      className={`${variants[variant]} text-white rounded-[2rem] border overflow-hidden
        ${hover ? 'transition-all duration-500 hover:shadow-2xl hover:shadow-primary/10 hover:-translate-y-1 hover:border-primary/20' : ''} 
        ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({ children, className = '', ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={`p-6 md:p-8 border-b border-white/5 ${className}`} {...props}>
      {children}
    </div>
  );
}

export function CardContent({ children, className = '', ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={`p-6 md:p-8 ${className}`} {...props}>
      {children}
    </div>
  );
}

export function CardTitle({ children, className = '', ...props }: HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h3 className={`text-2xl font-black tracking-tight ${className}`} {...props}>
      {children}
    </h3>
  );
}

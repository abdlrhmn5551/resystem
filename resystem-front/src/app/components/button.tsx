import { type ButtonHTMLAttributes, forwardRef } from 'react';
import { Loader2 } from 'lucide-react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'success' | 'outline' | 'purple';
  size?: 'sm' | 'md' | 'lg' | 'icon';
  loading?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = 'primary', size = 'md', loading, children, className = '', disabled, ...props }, ref) => {
    const baseStyles = 'inline-flex items-center justify-center gap-2 rounded-xl transition-all duration-300 font-bold disabled:opacity-50 disabled:cursor-not-allowed active:scale-95';

    const variants = {
      primary: 'bg-primary text-white hover:bg-primary/90 hover:shadow-[0_0_20px_rgba(255,122,0,0.4)] shadow-lg shadow-primary/20',
      secondary: 'bg-neutral-800 text-white hover:bg-neutral-700 border border-neutral-700',
      purple: 'bg-image-purple text-white hover:shadow-[0_0_20px_rgba(106,0,255,0.4)] shadow-lg shadow-purple-600/20',
      ghost: 'bg-transparent text-neutral-400 hover:text-white hover:bg-white/5',
      outline: 'bg-transparent text-white border-2 border-primary hover:bg-primary hover:text-white',
      danger: 'bg-red-600 text-white hover:bg-red-700 hover:shadow-[0_0_20px_rgba(220,38,38,0.4)]',
      success: 'bg-emerald-600 text-white hover:bg-emerald-700 hover:shadow-[0_0_20px_rgba(16,185,129,0.4)]',
    };

    const sizes = {
      sm: 'px-3 py-1.5 md:px-4 md:py-2 text-[10px] md:text-xs',
      md: 'px-5 py-2.5 md:px-6 md:py-3 text-xs md:text-sm',
      lg: 'px-8 py-4 md:px-10 md:py-5 text-sm md:text-base',
      icon: 'p-2.5 md:p-3',
    };

    return (
      <button
        ref={ref}
        className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`}
        disabled={disabled || loading}
        {...props}
      >
        {loading && <Loader2 className="w-4 h-4 animate-spin" />}
        {!loading && children}
      </button>
    );
  }
);

Button.displayName = 'Button';

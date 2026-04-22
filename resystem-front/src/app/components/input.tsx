import { type InputHTMLAttributes, forwardRef, type ReactNode } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  icon?: ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, helperText, icon, className = '', ...props }, ref) => {
    return (
      <div className="w-full space-y-2">
        {label && (
          <label className="block text-xs font-black uppercase tracking-widest text-neutral-400 ml-1">
            {label}
          </label>
        )}
        <div className="relative group/input">
          {icon && (
            <div className="absolute left-5 top-1/2 -translate-y-1/2 text-neutral-600 group-focus-within/input:text-primary transition-colors">
              {icon}
            </div>
          )}
          <input
            ref={ref}
            className={`w-full ${icon ? 'pl-14' : 'px-5'} py-4 bg-neutral-900 border-2 border-transparent rounded-[1.25rem] 
              text-white font-bold text-lg transition-all placeholder:text-neutral-600
              focus:outline-none focus:border-primary/50 focus:bg-neutral-800 focus:ring-4 focus:ring-primary/5
              disabled:opacity-50 disabled:cursor-not-allowed
              ${error ? 'border-red-500/50 focus:border-red-500' : ''}
              ${className}`}
            {...props}
          />
        </div>
        {error && (
          <p className="mt-1 text-xs font-bold text-red-500 ml-1">{error}</p>
        )}
        {helperText && !error && (
          <p className="mt-1 text-xs font-medium text-neutral-500 ml-1">{helperText}</p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';

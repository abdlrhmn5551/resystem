import { X } from 'lucide-react';
import type { HTMLAttributes } from 'react';

interface ModalProps extends HTMLAttributes<HTMLDivElement> {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  variant?: 'default' | 'glass';
}

export function Modal({ isOpen, onClose, title, children, variant = 'default', className = '' }: ModalProps) {
  if (!isOpen) return null;

  const variants = {
    default: 'bg-neutral-900 border-neutral-800',
    glass: 'glass',
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-in fade-in duration-300">
      <div className="fixed inset-0 bg-black/60 backdrop-blur-md" onClick={onClose} />
      <div className={`relative ${variants[variant]} border rounded-[2.5rem] shadow-2xl max-w-lg w-full max-h-[90vh] overflow-auto animate-in zoom-in-95 slide-in-from-bottom-4 duration-500 ${className}`}>
        {title && (
          <div className="flex items-center justify-between p-8 border-b border-white/5">
            <h2 className="text-2xl font-extrabold tracking-tight text-white">{title}</h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-white/5 rounded-xl transition-all text-neutral-400 hover:text-white"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        )}
        <div className="p-8">{children}</div>
      </div>
    </div>
  );
}

export function ModalFooter({ children, className = '' }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={`flex gap-4 justify-end pt-8 border-t border-white/5 ${className}`}>
      {children}
    </div>
  );
}

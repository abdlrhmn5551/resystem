import { X } from 'lucide-react';
import type { HTMLAttributes } from 'react';

interface ModalProps extends HTMLAttributes<HTMLDivElement> {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
}

export function Modal({ isOpen, onClose, title, children, className = '' }: ModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/60 backdrop-blur-md" onClick={onClose} />
      <div className={`relative glass-panel rounded-[2rem] shadow-[0_20px_50px_rgba(0,0,0,0.5)] max-w-lg w-full max-h-[90vh] overflow-auto animate-in zoom-in-95 duration-200 border-white/10 ${className}`}>
        {title && (
          <div className="flex items-center justify-between p-6 border-b border-white/5">
            <h2 className="text-2xl font-black text-white drop-shadow-md">{title}</h2>
            <button
              onClick={onClose}
              className="w-10 h-10 flex items-center justify-center glass rounded-xl hover:bg-white/10 text-white transition-all"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        )}
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}

export function ModalFooter({ children, className = '' }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={`flex gap-3 justify-end pt-6 border-t border-white/5 mt-4 ${className}`}>
      {children}
    </div>
  );
}

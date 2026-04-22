import { CheckCircle, XCircle, AlertCircle, Info, X } from 'lucide-react';

interface ToastProps {
  type?: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message?: string;
  onClose?: () => void;
}

export function Toast({ type = 'info', title, message, onClose }: ToastProps) {
  const icons = {
    success: <CheckCircle className="w-5 h-5 text-[var(--success)]" />,
    error: <XCircle className="w-5 h-5 text-[var(--danger)]" />,
    warning: <AlertCircle className="w-5 h-5 text-[var(--warning)]" />,
    info: <Info className="w-5 h-5 text-[var(--primary)]" />,
  };

  const colors = {
    success: 'border-[var(--success)]/20 bg-[var(--success)]/5',
    error: 'border-[var(--danger)]/20 bg-[var(--danger)]/5',
    warning: 'border-[var(--warning)]/20 bg-[var(--warning)]/5',
    info: 'border-[var(--primary)]/20 bg-[var(--primary)]/5',
  };

  return (
    <div className={`flex items-start gap-3 p-4 rounded-lg border ${colors[type]} shadow-lg`}>
      {icons[type]}
      <div className="flex-1">
        <h4 className="font-semibold mb-1">{title}</h4>
        {message && <p className="text-sm text-[var(--muted-foreground)]">{message}</p>}
      </div>
      {onClose && (
        <button onClick={onClose} className="p-1 hover:bg-[var(--muted)] rounded">
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}

import { Loader2 } from 'lucide-react';

export function LoadingSpinner() {
  return (
    <div className="flex items-center justify-center p-12">
      <Loader2 className="w-8 h-8 animate-spin text-[var(--primary)]" />
    </div>
  );
}

export function LoadingPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--background)]">
      <div className="text-center">
        <Loader2 className="w-12 h-12 animate-spin text-[var(--primary)] mx-auto mb-4" />
        <p className="text-[var(--muted-foreground)]">Loading...</p>
      </div>
    </div>
  );
}

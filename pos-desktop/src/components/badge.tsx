interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'primary' | 'accent' | 'secondary' | 'info';
  className?: string;
}

export function Badge({ children, variant = 'default', className = '' }: BadgeProps) {
  const variants = {
    default: 'bg-[var(--muted)] text-[var(--muted-foreground)]',
    secondary: 'bg-secondary text-secondary-foreground border border-border/50',
    success: 'bg-[var(--success)]/10 text-[var(--success)]',
    warning: 'bg-[var(--warning)]/10 text-[var(--warning)]',
    danger: 'bg-[var(--danger)]/10 text-[var(--danger)]',
    primary: 'bg-[var(--primary)]/10 text-[var(--primary)]',
    accent: 'bg-[var(--accent)]/10 text-[var(--accent)]',
    info: 'bg-blue-500/10 text-blue-500',
  };

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${variants[variant]} ${className}`}>
      {children}
    </span>
  );
}

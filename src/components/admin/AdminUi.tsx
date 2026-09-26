import type { ReactNode } from 'react';

/** En-tête Accueil DA : eyebrow + titre Playfair italic. */
export function AdminPageHeader({
  eyebrow = 'Administration',
  title,
  subtitle,
  actions,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  actions?: ReactNode;
}) {
  return (
    <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="admin-eyebrow mb-2">{eyebrow}</p>
        <h1 className="admin-title">{title}</h1>
        {subtitle ? (
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--admin-muted)]">{subtitle}</p>
        ) : null}
      </div>
      {actions ? <div className="flex shrink-0 flex-wrap gap-2">{actions}</div> : null}
    </header>
  );
}

export function AdminKpiCard({
  label,
  value,
  accent,
}: {
  label: string;
  value: string | number;
  accent?: 'gold' | 'emerald' | 'amber' | 'rose' | 'neutral' | 'violet';
}) {
  const accentClass =
    accent === 'emerald'
      ? 'text-emerald-400'
      : accent === 'amber'
        ? 'text-amber-400'
        : accent === 'rose'
          ? 'text-rose-400'
          : accent === 'gold' || accent === 'violet'
            ? 'text-[var(--admin-gold)]'
            : 'text-[var(--admin-fg)]';

  return (
    <div className="admin-card p-5 transition hover:border-[var(--admin-border-strong)]">
      <p className={`text-2xl font-semibold tabular-nums ${accentClass}`}>{value}</p>
      <p className="admin-eyebrow mt-2 normal-case tracking-[0.12em]">{label}</p>
    </div>
  );
}

export function AdminPanel({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <section className={`admin-card p-4 sm:p-6 ${className}`}>{children}</section>;
}

export function AdminSearchInput({
  value,
  onChange,
  placeholder = 'Rechercher…',
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <input
      type="search"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="admin-input max-w-sm"
    />
  );
}

export function AdminBadge({
  children,
  tone = 'neutral',
}: {
  children: ReactNode;
  tone?: 'neutral' | 'success' | 'warning' | 'danger' | 'info';
}) {
  const tones = {
    neutral: 'bg-white/10 text-[var(--admin-muted)]',
    success: 'bg-emerald-500/15 text-emerald-300',
    warning: 'bg-amber-500/15 text-amber-300',
    danger: 'bg-rose-500/15 text-rose-300',
    info: 'bg-white/10 text-[var(--admin-fg)]',
  };
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-medium uppercase tracking-wide ${tones[tone]}`}
    >
      {children}
    </span>
  );
}

export function AdminTableWrap({ children }: { children: ReactNode }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-[var(--admin-border)]">
      <table className="w-full min-w-[640px] text-left text-sm">{children}</table>
    </div>
  );
}

export function AdminConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Confirmer',
  danger,
  busy,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  danger?: boolean;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="admin-card w-full max-w-md p-6 shadow-2xl">
        <p className="admin-eyebrow mb-2">Confirmation</p>
        <h3 className="font-serif text-xl italic text-[var(--admin-fg)]">{title}</h3>
        <p className="mt-2 text-sm text-[var(--admin-muted)]">{message}</p>
        <div className="mt-6 flex justify-end gap-3">
          <button type="button" onClick={onCancel} disabled={busy} className="admin-btn-ghost">
            Annuler
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={busy}
            className={danger ? 'admin-btn-danger px-4 py-2' : 'admin-btn-primary'}
          >
            {busy ? '…' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export function formatAdminDate(iso: string | null | undefined): string {
  if (!iso) return '—';
  return new Intl.DateTimeFormat('fr-FR', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(iso));
}

export const ADMIN_PAGE_SIZE = 50;

/** Pagination listes admin (offset = page * pageSize). */
export function AdminPager({
  page,
  pageSize = ADMIN_PAGE_SIZE,
  total,
  onPageChange,
}: {
  page: number;
  pageSize?: number;
  total: number;
  onPageChange: (page: number) => void;
}) {
  const totalPages = Math.max(1, Math.ceil(Math.max(0, total) / pageSize));
  if (total <= pageSize && page === 0) return null;
  const from = total === 0 ? 0 : page * pageSize + 1;
  const to = Math.min(total, (page + 1) * pageSize);
  return (
    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-zinc-500">
      <p>
        {from}–{to} sur {total}
      </p>
      <div className="flex gap-2">
        <button
          type="button"
          disabled={page <= 0}
          onClick={() => onPageChange(page - 1)}
          className="rounded-lg border border-white/10 px-3 py-1.5 disabled:opacity-40 hover:bg-white/[0.04]"
        >
          Précédent
        </button>
        <span className="px-2 py-1.5 tabular-nums">
          {page + 1} / {totalPages}
        </span>
        <button
          type="button"
          disabled={page + 1 >= totalPages}
          onClick={() => onPageChange(page + 1)}
          className="rounded-lg border border-white/10 px-3 py-1.5 disabled:opacity-40 hover:bg-white/[0.04]"
        >
          Suivant
        </button>
      </div>
    </div>
  );
}

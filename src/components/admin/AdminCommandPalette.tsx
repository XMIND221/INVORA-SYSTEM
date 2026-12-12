import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CalendarDays, CornerDownLeft, LayoutGrid, Loader2, Search, User } from 'lucide-react';
import { allAdminTabs } from '@/lib/admin-spaces';
import { ADMIN_ROUTES } from '@/lib/constants';
import { listPlatformAdminEvents, listPlatformAdminUsers } from '@/services/platform-admin.service';

type Entry = {
  id: string;
  group: 'Navigation' | 'Comptes' | 'Événements';
  label: string;
  hint?: string;
  to: string;
};

/** Palette de commandes (Ctrl+K) : aller à n'importe quel onglet, chercher un compte ou un événement. */
export function AdminCommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const [remote, setRemote] = useState<Entry[]>([]);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    setActive(0);
    setRemote([]);
    const t = setTimeout(() => inputRef.current?.focus(), 20);
    return () => {
      clearTimeout(t);
    };
  }, [open]);

  // Recherche serveur (comptes + événements) après une courte pause de frappe.
  useEffect(() => {
    const q = query.trim();
    if (!open || q.length < 2) {
      setRemote([]);
      return;
    }
    let cancelled = false;
    setSearching(true);
    const t = setTimeout(() => {
      void Promise.allSettled([listPlatformAdminUsers(q, undefined, 5, 0), listPlatformAdminEvents(q, undefined, 5, 0)])
        .then(([users, events]) => {
          if (cancelled) return;
          const out: Entry[] = [];
          if (users.status === 'fulfilled') {
            for (const u of users.value.rows) {
              out.push({
                id: `u-${u.id}`,
                group: 'Comptes',
                label: u.fullName || u.email || u.phone || 'Compte',
                hint: u.email,
                to: `${ADMIN_ROUTES.users}?user=${encodeURIComponent(u.id)}`,
              });
            }
          }
          if (events.status === 'fulfilled') {
            for (const e of events.value.rows) {
              out.push({
                id: `e-${e.id}`,
                group: 'Événements',
                label: e.title || 'Événement',
                hint: e.organizerName ?? undefined,
                to: `${ADMIN_ROUTES.events}?q=${encodeURIComponent(e.title || '')}`,
              });
            }
          }
          setRemote(out);
        })
        .finally(() => {
          if (!cancelled) setSearching(false);
        });
    }, 250);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [query, open]);

  const entries = useMemo(() => {
    const q = query.trim().toLowerCase();
    const nav: Entry[] = allAdminTabs()
      .filter(({ space, tab }) => !q || `${space.label} ${tab.label}`.toLowerCase().includes(q))
      .map(({ space, tab, path }) => ({
        id: `n-${space.id}-${tab.id}`,
        group: 'Navigation' as const,
        label: tab.label,
        hint: space.label,
        to: path,
      }));
    return [...nav.slice(0, q ? 8 : 12), ...remote];
  }, [query, remote]);

  useEffect(() => {
    setActive(0);
  }, [entries.length]);

  if (!open) return null;

  function go(e: Entry | undefined) {
    if (!e) return;
    onClose();
    void navigate(e.to);
  }

  let lastGroup = '';

  return (
    <div
      className="fixed inset-0 z-[60] flex items-start justify-center bg-black/70 px-4 pt-[12vh] backdrop-blur-sm"
      onMouseDown={onClose}
      role="presentation"
    >
      <div
        className="admin-card w-full max-w-xl overflow-hidden shadow-2xl"
        onMouseDown={(e) => {
          e.stopPropagation();
        }}
        role="dialog"
        aria-label="Recherche rapide"
      >
        <div className="flex items-center gap-3 border-b border-[var(--admin-border)] px-4">
          {searching ? (
            <Loader2 className="size-4 animate-spin text-[var(--admin-muted)]" />
          ) : (
            <Search className="size-4 text-[var(--admin-muted)]" />
          )}
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
            }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                setActive((a) => Math.min(entries.length - 1, a + 1));
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setActive((a) => Math.max(0, a - 1));
              } else if (e.key === 'Enter') {
                e.preventDefault();
                go(entries[active]);
              } else if (e.key === 'Escape') {
                onClose();
              }
            }}
            placeholder="Aller à une page, chercher un compte, un e-mail, un événement…"
            className="h-14 flex-1 bg-transparent text-[15px] text-[var(--admin-fg)] outline-none placeholder:text-[var(--admin-faint)]"
          />
          <span className="admin-kbd">Échap</span>
        </div>
        <ul className="max-h-[52vh] overflow-y-auto p-2">
          {entries.length === 0 ? (
            <li className="px-3 py-8 text-center text-sm text-[var(--admin-muted)]">
              {searching ? 'Recherche…' : 'Aucun résultat.'}
            </li>
          ) : (
            entries.map((e, i) => {
              const header = e.group !== lastGroup ? e.group : null;
              lastGroup = e.group;
              const Icon = e.group === 'Comptes' ? User : e.group === 'Événements' ? CalendarDays : LayoutGrid;
              return (
                <li key={e.id}>
                  {header ? (
                    <p className="px-3 pb-1 pt-3 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[var(--admin-faint)]">
                      {header}
                    </p>
                  ) : null}
                  <button
                    type="button"
                    onMouseEnter={() => {
                      setActive(i);
                    }}
                    onClick={() => {
                      go(e);
                    }}
                    className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm ${
                      i === active ? 'bg-white/[0.07] text-[var(--admin-fg)]' : 'text-[var(--admin-muted)]'
                    }`}
                  >
                    <Icon className="size-4 shrink-0" />
                    <span className="min-w-0 flex-1 truncate">
                      <span className="text-[var(--admin-fg)]">{e.label}</span>
                      {e.hint ? <span className="ml-2 text-xs text-[var(--admin-faint)]">{e.hint}</span> : null}
                    </span>
                    {i === active ? <CornerDownLeft className="size-3.5 shrink-0" /> : null}
                  </button>
                </li>
              );
            })
          )}
        </ul>
      </div>
    </div>
  );
}

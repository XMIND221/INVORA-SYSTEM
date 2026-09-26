import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Clock,
  Loader2,
  Mail,
  MessageSquare,
  Phone,
  Send,
  Shield,
  User,
} from 'lucide-react';
import { AdminBadge, formatAdminDate } from '@/components/admin/AdminUi';
import {
  SUPPORT_PRIORITY,
  SUPPORT_STATUS,
  supportCategoryLabel,
  supportPriorityLabel,
  supportStatusLabel,
  type SupportPriorityKey,
  type SupportStatusKey,
} from '@/components/admin/support/support-constants';
import { ADMIN_ROUTES } from '@/lib/constants';
import type { AdminSupportTicketDetail } from '@/services/platform-admin.service';

type Props = {
  ticket: AdminSupportTicketDetail | undefined;
  isLoading: boolean;
  busy: boolean;
  onReply: (body: string, options: { status?: string; priority?: string; isInternal: boolean }) => void;
  onUpdateMeta: (options: { status?: string; priority?: string }) => void;
};

export function SupportTicketPanel({ ticket, isLoading, busy, onReply, onUpdateMeta }: Props) {
  const [reply, setReply] = useState('');
  const [status, setStatus] = useState('');
  const [priority, setPriority] = useState('');
  const [internalNote, setInternalNote] = useState(false);

  if (isLoading) {
    return (
      <div className="flex min-h-[520px] items-center justify-center rounded-2xl border border-white/8 bg-[#0a0a10]/60">
        <Loader2 className="size-7 animate-spin text-violet-400" />
      </div>
    );
  }

  if (!ticket) {
    return (
      <div className="flex min-h-[520px] flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 bg-[#0a0a10]/40 px-8 text-center">
        <MessageSquare className="size-10 text-zinc-700" />
        <p className="mt-4 text-sm text-zinc-400">Sélectionnez un ticket dans la boîte de réception</p>
        <p className="mt-1 max-w-sm text-xs text-zinc-600">
          Consultez le fil de discussion, répondez à l&apos;utilisateur et changez le statut en un clic.
        </p>
      </div>
    );
  }

  const currentStatus = SUPPORT_STATUS[ticket.status as SupportStatusKey];

  function handleSend() {
    if (!reply.trim()) return;
    onReply(reply.trim(), {
      status: status || undefined,
      priority: priority || undefined,
      isInternal: internalNote,
    });
    setReply('');
    setStatus('');
    setPriority('');
    setInternalNote(false);
  }

  function handleApplyMeta() {
    if (!status && !priority) return;
    onUpdateMeta({
      status: status || undefined,
      priority: priority || undefined,
    });
    setStatus('');
    setPriority('');
  }

  return (
    <div className="flex min-h-[520px] flex-col rounded-2xl border border-white/8 bg-[#0a0a10]/80 backdrop-blur-sm">
      <header className="border-b border-white/8 px-5 py-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            {ticket.reference ? (
              <p className="font-mono text-xs text-violet-400">{ticket.reference}</p>
            ) : null}
            <h2 className="mt-1 text-lg font-semibold text-white">{ticket.subject}</h2>
            <div className="mt-2 flex flex-wrap gap-2">
              <AdminBadge tone={currentStatus?.tone ?? 'neutral'}>
                {supportStatusLabel(ticket.status)}
              </AdminBadge>
              <AdminBadge tone={SUPPORT_PRIORITY[ticket.priority as SupportPriorityKey]?.tone ?? 'neutral'}>
                {supportPriorityLabel(ticket.priority)}
              </AdminBadge>
              <span className="text-xs text-zinc-500">{supportCategoryLabel(ticket.category)}</span>
            </div>
          </div>
          <div className="text-right text-xs text-zinc-500">
            <p className="inline-flex items-center gap-1">
              <Clock className="size-3.5" />
              {formatAdminDate(ticket.createdAt)}
            </p>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-4 rounded-xl bg-white/[0.03] px-4 py-3 text-sm">
          <div className="flex items-center gap-2 text-zinc-300">
            <User className="size-4 text-zinc-500" />
            {ticket.userName ?? ticket.userEmail ?? 'Anonyme'}
          </div>
          {ticket.userEmail ? (
            <a
              href={`mailto:${ticket.userEmail}`}
              className="inline-flex items-center gap-1.5 text-zinc-400 hover:text-violet-300"
            >
              <Mail className="size-3.5" />
              {ticket.userEmail}
            </a>
          ) : null}
          {ticket.user?.phone ? (
            <span className="inline-flex items-center gap-1.5 text-zinc-500">
              <Phone className="size-3.5" />
              {ticket.user.phone}
            </span>
          ) : null}
          {ticket.userId ? (
            <Link
              to={`${ADMIN_ROUTES.users}?user=${encodeURIComponent(ticket.userId)}`}
              className="ml-auto text-xs text-violet-400 hover:underline"
              onClick={() => {
                sessionStorage.setItem('admin.users.preselect', ticket.userId!);
              }}
            >
              Voir le profil →
            </Link>
          ) : null}
        </div>
      </header>

      <div className="flex-1 space-y-3 overflow-y-auto px-5 py-4">
        {ticket.messages.map((msg) => {
          const isAdmin = msg.authorRole === 'admin';
          const isSystem = msg.authorRole === 'system';
          return (
            <div
              key={msg.id}
              className={`flex ${isAdmin || isSystem ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 ${
                  msg.isInternal
                    ? 'border border-amber-500/20 bg-amber-500/5'
                    : isAdmin
                      ? 'bg-violet-600/20 text-violet-50'
                      : 'bg-white/[0.05] text-zinc-200'
                }`}
              >
                <div className="mb-1 flex items-center gap-2 text-[11px] text-zinc-500">
                  {isAdmin ? <Shield className="size-3" /> : <User className="size-3" />}
                  <span>{msg.authorName ?? (isAdmin ? 'INVORA' : 'Utilisateur')}</span>
                  {msg.isInternal ? (
                    <span className="rounded bg-amber-500/20 px-1.5 text-amber-300">Note interne</span>
                  ) : null}
                  <span>· {formatAdminDate(msg.createdAt)}</span>
                </div>
                <p className="whitespace-pre-wrap text-sm leading-relaxed">{msg.body}</p>
              </div>
            </div>
          );
        })}
      </div>

      <footer className="border-t border-white/8 p-4">
        <div className="mb-3 flex flex-wrap gap-2">
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="rounded-lg border border-white/10 bg-black/40 px-2 py-1.5 text-xs text-zinc-300"
          >
            <option value="">Statut inchangé</option>
            {(Object.keys(SUPPORT_STATUS) as SupportStatusKey[]).map((s) => (
              <option key={s} value={s}>
                → {SUPPORT_STATUS[s].label}
              </option>
            ))}
          </select>
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            className="rounded-lg border border-white/10 bg-black/40 px-2 py-1.5 text-xs text-zinc-300"
          >
            <option value="">Priorité inchangée</option>
            {(Object.keys(SUPPORT_PRIORITY) as SupportPriorityKey[]).map((p) => (
              <option key={p} value={p}>
                {SUPPORT_PRIORITY[p].label}
              </option>
            ))}
          </select>
          <label className="inline-flex items-center gap-2 rounded-lg border border-white/10 px-2 py-1.5 text-xs text-zinc-400">
            <input
              type="checkbox"
              checked={internalNote}
              onChange={(e) => setInternalNote(e.target.checked)}
              className="rounded border-white/20"
            />
            Note interne
          </label>
          <button
            type="button"
            disabled={busy || (!status && !priority)}
            onClick={handleApplyMeta}
            className="rounded-lg border border-violet-500/30 bg-violet-600/15 px-3 py-1.5 text-xs text-violet-200 transition hover:bg-violet-600/25 disabled:opacity-40"
          >
            Appliquer sans message
          </button>
        </div>
        <div className="flex gap-2">
          <textarea
            value={reply}
            onChange={(e) => setReply(e.target.value)}
            rows={3}
            placeholder={
              internalNote
                ? 'Note visible uniquement par l’équipe INVORA…'
                : 'Réponse à envoyer à l’utilisateur…'
            }
            className="min-h-[80px] flex-1 resize-none rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-sm text-zinc-100 outline-none focus:border-violet-500/40"
          />
          <button
            type="button"
            disabled={busy || !reply.trim()}
            onClick={handleSend}
            className="flex shrink-0 flex-col items-center justify-center gap-1 rounded-xl bg-violet-600 px-4 text-sm font-medium text-white transition hover:bg-violet-500 disabled:opacity-40"
          >
            {busy ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
            Envoyer
          </button>
        </div>
      </footer>
    </div>
  );
}

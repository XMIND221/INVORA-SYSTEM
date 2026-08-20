import { useState } from 'react';
import { Loader2, X } from 'lucide-react';
import { SUPPORT_CATEGORIES, SUPPORT_PRIORITY, type SupportPriorityKey } from './support-constants';

type Props = {
  open: boolean;
  busy: boolean;
  onClose: () => void;
  onSubmit: (data: {
    subject: string;
    message: string;
    category: string;
    priority: string;
    userEmail: string;
    userName: string;
  }) => void;
};

export function SupportCreateModal({ open, busy, onClose, onSubmit }: Props) {
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [category, setCategory] = useState('reclamation');
  const [priority, setPriority] = useState<SupportPriorityKey>('normal');
  const [userEmail, setUserEmail] = useState('');
  const [userName, setUserName] = useState('');

  if (!open) return null;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onSubmit({ subject, message, category, priority, userEmail, userName });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-lg rounded-2xl border border-white/10 bg-[#12121a] p-6 shadow-2xl"
      >
        <div className="mb-5 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-white">Nouveau ticket support</h3>
          <button type="button" onClick={onClose} className="text-zinc-500 hover:text-zinc-300">
            <X className="size-5" />
          </button>
        </div>

        <div className="space-y-3">
          <input
            required
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Sujet"
            className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2.5 text-sm"
          />
          <textarea
            required
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows={4}
            placeholder="Description du problème"
            className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2.5 text-sm"
          />
          <div className="grid grid-cols-2 gap-2">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-sm"
            >
              {SUPPORT_CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as SupportPriorityKey)}
              className="rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-sm"
            >
              {(Object.keys(SUPPORT_PRIORITY) as SupportPriorityKey[]).map((p) => (
                <option key={p} value={p}>
                  {SUPPORT_PRIORITY[p].label}
                </option>
              ))}
            </select>
          </div>
          <input
            value={userEmail}
            onChange={(e) => setUserEmail(e.target.value)}
            placeholder="Email utilisateur (optionnel)"
            type="email"
            className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2.5 text-sm"
          />
          <input
            value={userName}
            onChange={(e) => setUserName(e.target.value)}
            placeholder="Nom utilisateur (optionnel)"
            className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2.5 text-sm"
          />
        </div>

        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-4 py-2 text-sm text-zinc-400 hover:bg-white/5"
          >
            Annuler
          </button>
          <button
            type="submit"
            disabled={busy}
            className="inline-flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
          >
            {busy ? <Loader2 className="size-4 animate-spin" /> : null}
            Créer le ticket
          </button>
        </div>
      </form>
    </div>
  );
}

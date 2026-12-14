import { useCallback, useEffect, useMemo, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { supabase } from '@/supabase/client';
import { rpcCall } from '@/lib/supabase-call';
import { env } from '@/lib/env';

type Line = { key: string; label: string; quantity?: number; amountFcfa?: number; covered?: number; alreadyPaid?: boolean };
type Option = { key: string; label: string; description?: string; amountFcfa?: number };
type Invoice = {
  id: string;
  number: string;
  token: string;
  status: 'sent' | 'paid' | 'cancelled';
  eventTitle: string;
  organizerName: string;
  whatsappMasked: string | null;
  invitations: number;
  scannerSeats: number;
  seating: boolean;
  lines: Line[];
  options?: Option[];
  totalFcfa: number;
  createdAt: string;
  paidAt: string | null;
};

const fcfa = (n: number) => `${Math.round(n).toLocaleString('fr-FR')} FCFA`;
const SUPABASE_URL = String(env.VITE_SUPABASE_URL ?? '').replace(/\/$/, '');

/** invoravenue.com/payer/<jeton> : facture organisateur reçue sur WhatsApp, modifiable puis réglée. */
export default function PayInvoicePage() {
  const { token = '' } = useParams<{ token: string }>();
  const [params] = useSearchParams();
  const back = params.get('retour');
  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [state, setState] = useState<'loading' | 'ready' | 'not_found' | 'error'>('loading');
  const [draft, setDraft] = useState({ invitations: 0, scannerSeats: 0, seating: false });
  const [busy, setBusy] = useState<null | 'save' | 'pay'>(null);
  const [message, setMessage] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const res = await rpcCall<{ ok: boolean; invoice?: Invoice }>('get_invoice_by_token', { p_token: token });
      if (!res?.ok || !res.invoice || res.invoice.status === 'cancelled') {
        setState('not_found');
        return null;
      }
      setInvoice(res.invoice);
      setDraft({ invitations: res.invoice.invitations, scannerSeats: res.invoice.scannerSeats, seating: res.invoice.seating });
      setState('ready');
      return res.invoice;
    } catch {
      setState('error');
      return null;
    }
  }, [token]);

  useEffect(() => {
    void load();
  }, [load]);

  // Retour du paiement : on attend la confirmation du prestataire (webhook).
  useEffect(() => {
    if (back !== 'succes' || !invoice || invoice.status === 'paid') return;
    let tries = 0;
    const timer = window.setInterval(async () => {
      tries += 1;
      const next = await load();
      if (next?.status === 'paid' || tries >= 20) window.clearInterval(timer);
    }, 3000);
    return () => window.clearInterval(timer);
  }, [back, invoice, load]);

  const dirty = useMemo(
    () =>
      invoice != null &&
      (draft.invitations !== invoice.invitations ||
        draft.scannerSeats !== invoice.scannerSeats ||
        draft.seating !== invoice.seating),
    [draft, invoice],
  );

  async function save() {
    setBusy('save');
    setMessage(null);
    try {
      const res = await rpcCall<{ ok: boolean; reason?: string; invoice?: Invoice }>('update_invoice_by_token', {
        p_token: token,
        p_invitations: draft.invitations,
        p_scanner_seats: draft.scannerSeats,
        p_seating: draft.seating,
      });
      if (!res.ok) {
        setMessage(
          res.reason === 'locked'
            ? 'Cette facture est déjà réglée.'
            : res.reason === 'amount_below_minimum'
              ? 'Le total doit être d’au moins 100 FCFA.'
              : 'Modification impossible pour le moment.',
        );
        return;
      }
      await load();
      await supabase.functions.invoke('invoice-whatsapp-send', { body: { token } }).catch(() => undefined);
      setMessage('Facture mise à jour. La nouvelle version vous a été envoyée sur WhatsApp.');
    } catch {
      setMessage('Modification impossible pour le moment. Réessayez.');
    } finally {
      setBusy(null);
    }
  }

  async function pay() {
    setBusy('pay');
    setMessage(null);
    try {
      const { data, error } = await supabase.functions.invoke('invoice-pay-initiate', { body: { token } });
      if (error) throw error;
      if (data?.alreadyPaid) {
        await load();
        return;
      }
      if (!data?.checkoutUrl) throw new Error('checkout_unavailable');
      window.location.assign(String(data.checkoutUrl));
    } catch {
      setMessage('Le paiement est momentanément indisponible. Réessayez dans un instant.');
      setBusy(null);
    }
  }

  const shell = (children: React.ReactNode) => (
    <div className="min-h-screen bg-[#0B0E13] text-[#F4EFE6] flex justify-center px-4 py-10">
      <div className="w-full max-w-md space-y-5">
        <img src="/brand/invora-typo-nuit.png" alt="INVORA" className="block w-auto" style={{ height: 13 }} />
        {children}
      </div>
    </div>
  );

  if (state === 'loading') return shell(<p className="text-sm text-white/60">Chargement de votre facture…</p>);
  if (state === 'not_found')
    return shell(
      <div className="space-y-2">
        <h1 className="text-2xl font-semibold">Facture introuvable</h1>
        <p className="text-sm text-white/60">
          Ce lien n’est plus valable, ou une version plus récente de la facture vous a été envoyée sur WhatsApp.
        </p>
      </div>,
    );
  if (state === 'error' || !invoice)
    return shell(
      <div className="space-y-3">
        <h1 className="text-2xl font-semibold">Connexion impossible</h1>
        <button className="rounded-xl bg-[#C9A45C] px-4 py-2 text-[#0B0E13] font-semibold" onClick={() => void load()}>
          Réessayer
        </button>
      </div>,
    );

  const paid = invoice.status === 'paid';
  const seatingOption = invoice.options?.find((o) => o.key === 'seating');
  const pdfHref = SUPABASE_URL ? `${SUPABASE_URL}/functions/v1/invoice-pdf?t=${encodeURIComponent(token)}` : null;

  const stepper = (label: string, key: 'invitations' | 'scannerSeats', max: number) => (
    <div className="flex items-center justify-between gap-3">
      <span className="text-sm">{label}</span>
      <div className="flex items-center gap-2">
        <button
          type="button"
          aria-label={`Diminuer ${label}`}
          disabled={paid}
          className="size-9 rounded-full bg-white/10 text-lg disabled:opacity-40"
          onClick={() => setDraft((d) => ({ ...d, [key]: Math.max(0, d[key] - 1) }))}
        >
          −
        </button>
        <input
          aria-label={label}
          inputMode="numeric"
          disabled={paid}
          className="w-16 rounded-lg bg-white/5 px-2 py-1 text-center"
          value={draft[key]}
          onChange={(e) => {
            const n = Math.min(max, Math.max(0, Number(e.target.value.replace(/\D/g, '')) || 0));
            setDraft((d) => ({ ...d, [key]: n }));
          }}
        />
        <button
          type="button"
          aria-label={`Augmenter ${label}`}
          disabled={paid}
          className="size-9 rounded-full bg-white/10 text-lg disabled:opacity-40"
          onClick={() => setDraft((d) => ({ ...d, [key]: Math.min(max, d[key] + 1) }))}
        >
          +
        </button>
      </div>
    </div>
  );

  return shell(
    <>
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold">{paid ? 'Facture réglée ✅' : 'Votre facture'}</h1>
        <p className="text-sm text-white/60">
          N° {invoice.number} · {invoice.eventTitle}
        </p>
      </div>

      {back === 'succes' && !paid ? (
        <div className="rounded-2xl border border-[#C9A45C]/40 bg-[#C9A45C]/10 p-4 text-sm">
          Paiement reçu par le prestataire, confirmation en cours… Cette page se met à jour toute seule.
        </div>
      ) : null}
      {back === 'annule' && !paid ? (
        <div className="rounded-2xl border border-white/15 p-4 text-sm text-white/80">
          Paiement annulé. Rien n’a été débité. Vous pouvez réessayer quand vous voulez.
        </div>
      ) : null}

      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 space-y-4">
        <p className="text-xs uppercase tracking-wider text-white/50">Configuration</p>
        {stepper('Invitations', 'invitations', 5000)}
        {stepper('Agents scanner', 'scannerSeats', 200)}
        {draft.seating ? (
          <div className="flex items-center justify-between text-sm">
            <span>Plan de salle interactif</span>
            {!paid ? (
              <button type="button" className="text-[#C9A45C] font-semibold" onClick={() => setDraft((d) => ({ ...d, seating: false }))}>
                Retirer
              </button>
            ) : (
              <span className="text-white/60">Activé</span>
            )}
          </div>
        ) : null}
      </div>

      {!paid && !draft.seating && seatingOption ? (
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold">{seatingOption.label}</p>
            <p className="text-xs text-white/60">{seatingOption.description}</p>
            {seatingOption.amountFcfa ? <p className="text-xs text-[#C9A45C] mt-1">{fcfa(seatingOption.amountFcfa)}</p> : null}
          </div>
          <button
            type="button"
            className="rounded-xl bg-white/10 px-3 py-2 text-sm font-semibold"
            onClick={() => setDraft((d) => ({ ...d, seating: true }))}
          >
            Ajouter
          </button>
        </div>
      ) : null}

      {dirty ? (
        <button
          type="button"
          disabled={busy != null}
          onClick={() => void save()}
          className="w-full rounded-xl border border-[#C9A45C] py-3 font-semibold text-[#C9A45C] disabled:opacity-50"
        >
          {busy === 'save' ? 'Mise à jour…' : 'Mettre à jour ma facture'}
        </button>
      ) : (
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 space-y-2">
          {invoice.lines
            .filter((l) => l.key === 'credits' || l.key === 'seating' || l.key === 'messages')
            .map((l) => (
              <div key={l.key} className="flex justify-between gap-3 text-sm">
                <span className="text-white/70">
                  {l.label}
                  {l.key === 'credits' ? ` · ${l.quantity ?? 0}` : ''}
                  {l.key === 'messages' ? ` · ${l.quantity ?? 0} messages` : ''}
                  {l.key === 'credits' && (l.covered ?? 0) > 0 ? ` (${l.covered} déjà couverts)` : ''}
                </span>
                <span>{l.alreadyPaid ? 'Réglé' : fcfa(l.amountFcfa ?? 0)}</span>
              </div>
            ))}
          <div className="flex justify-between border-t border-white/10 pt-3">
            <span className="font-semibold">Total</span>
            <span className="text-xl font-semibold">{fcfa(invoice.totalFcfa)}</span>
          </div>
        </div>
      )}

      {message ? <p className="text-sm text-white/80">{message}</p> : null}

      {paid ? (
        <p className="text-sm text-white/70">
          Merci ! Votre distribution est débloquée dans l’app INVORA. La facture acquittée vous a été envoyée sur WhatsApp.
        </p>
      ) : (
        <>
          <p className="text-sm text-white/70">⚠️ Votre distribution démarre après règlement de cette facture.</p>
          <button
            type="button"
            disabled={busy != null || dirty}
            onClick={() => void pay()}
            className="w-full rounded-xl bg-[#C9A45C] py-3.5 font-semibold text-[#0B0E13] disabled:opacity-50"
          >
            {busy === 'pay' ? 'Ouverture du paiement…' : `Régler ${fcfa(invoice.totalFcfa)}`}
          </button>
          <p className="text-center text-xs text-white/50">Wave · Orange Money · Carte bancaire — paiement sécurisé Bictorys</p>
        </>
      )}

      {pdfHref ? (
        <a href={pdfHref} target="_blank" rel="noreferrer" className="block text-center text-sm text-[#C9A45C] underline">
          Télécharger le PDF
        </a>
      ) : null}
    </>,
  );
}

import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { ArrowLeft, Plus } from 'lucide-react';
import {
  lovableEventHub,
  lovableEventInviterDistribute,
  lovableInvitePublic,
} from '@/lib/constants';
import { PageHeader } from '@/components/lovable/PageHeader';
import { RoleContextBar } from '@/components/lovable/RoleContextBar';
import { InviterStatusBadge } from '@/components/lovable/InviterStatusBadge';
import { useAddInviterGuest, useInviterAccessTypes, useInviterGuests } from '@/hooks/useInviter';
import { AsyncSection } from '@/components/lovable/PageGates';
import { LoadingCard } from '@/components/lovable/ui-states';
import { OrganizerEventShell } from '@/components/lovable/OrganizerEventShell';
import type { OrganizerEventRecord } from '@/hooks/useOrganizerEvent';

export default function InviterGuestsPage() {
  return (
    <OrganizerEventShell location="Invités">
      {({ eventId, event }) => {
        if (event.universe !== 'inviter') {
          return <Navigate to={lovableEventHub(eventId)} replace />;
        }
        return <InviterGuestsContent eventId={eventId} event={event} />;
      }}
    </OrganizerEventShell>
  );
}

function InviterGuestsContent({
  eventId,
  event,
}: {
  eventId: string;
  event: OrganizerEventRecord;
}) {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [accessTypeCode, setAccessTypeCode] = useState('standard');
  const [formError, setFormError] = useState<string | null>(null);

  const guestsQuery = useInviterGuests(eventId);
  const guests = guestsQuery.data;
  const typesQuery = useInviterAccessTypes(eventId);
  const accessTypes = typesQuery.data;
  const addGuest = useAddInviterGuest(eventId ?? '');

  const handleAdd = async () => {
    setFormError(null);
    const result = await addGuest.mutateAsync({
      firstName,
      lastName,
      phone,
      email: email || undefined,
      accessTypeCode,
    });
    if (result.errors?.length) {
      setFormError(result.errors.join(', '));
      return;
    }
    setFirstName('');
    setLastName('');
    setPhone('');
    setEmail('');
  };

  return (
    <div className="pb-4">
      <RoleContextBar location="Invités" />
      <div className="px-6">
        <Link
          to={lovableEventHub(eventId)}
          className="inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.2em] text-muted-foreground mb-4"
        >
          <ArrowLeft className="size-3" />
          Expérience
        </Link>

        <PageHeader
          eyebrow="Étape 1 · Invités"
          title={
            <>
              Ajouter
              <br />
              <span className="font-serif italic">des invités.</span>
            </>
          }
          description="Nom, téléphone, email — puis type d’accès (Standard, VIP, Staff, Partenaire, Presse)."
        />

        <div className="p-4 mb-6 rounded-xl bg-surface border border-border space-y-2">
          <p className="eyebrow mb-2">Étape 1 — Ajouter un invité</p>
          <div className="grid grid-cols-2 gap-2">
            <input
              placeholder="Prénom"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              className="p-3 bg-background border border-border rounded-lg text-sm outline-none"
            />
            <input
              placeholder="Nom"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              className="p-3 bg-background border border-border rounded-lg text-sm outline-none"
            />
          </div>
          <input
            placeholder="Téléphone"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full p-3 bg-background border border-border rounded-lg text-sm outline-none"
          />
          <input
            placeholder="Email (optionnel)"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full p-3 bg-background border border-border rounded-lg text-sm outline-none"
          />
          <select
            value={accessTypeCode}
            onChange={(e) => setAccessTypeCode(e.target.value)}
            className="w-full p-3 bg-background border border-border rounded-lg text-sm outline-none"
          >
            {accessTypes.map((t) => (
              <option key={t.code} value={t.code}>
                {t.label}
              </option>
            ))}
          </select>
          {formError && <p className="text-xs text-destructive">{formError}</p>}
          <button
            type="button"
            disabled={addGuest.isPending}
            onClick={() => void handleAdd()}
            className="w-full py-3 bg-primary text-primary-foreground rounded-xl text-sm font-medium flex items-center justify-center gap-2 disabled:opacity-60"
          >
            <Plus className="size-4" />
            {addGuest.isPending ? 'Création…' : 'Créer l’accès'}
          </button>
          <Link
            to={lovableEventInviterDistribute(eventId)}
            className="block text-center text-[10px] uppercase tracking-[0.2em] text-muted-foreground mt-3 underline"
          >
            Étape 3 — Distribuer les accès →
          </Link>
        </div>

        <AsyncSection
          isLoading={guestsQuery.isBlocking || typesQuery.isBlocking}
          isError={guestsQuery.isError || typesQuery.isError}
          error={guestsQuery.error ?? typesQuery.error}
          onRetry={() => {
            void guestsQuery.refetch();
            void typesQuery.refetch();
          }}
          skeleton={
            <div className="space-y-3">
              <LoadingCard />
              <LoadingCard />
            </div>
          }
        >
        <ul className="space-y-3">
          {guests.map((g) => {
            const typeLabel = accessTypes.find((t) => t.code === g.accessTypeCode)?.label ?? g.accessTypeCode;
            return (
              <li key={g.id} className="p-4 rounded-xl bg-surface border border-border">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-medium">
                      {g.firstName} {g.lastName}
                    </p>
                    <p className="font-mono text-[10px] text-muted-foreground mt-1">{g.phone}</p>
                    {g.email && (
                      <p className="text-[10px] text-muted-foreground mt-0.5">{g.email}</p>
                    )}
                  </div>
                  <InviterStatusBadge status={g.status} />
                </div>
                <div className="flex flex-wrap gap-2 mt-3">
                  <span className="text-[9px] uppercase tracking-[0.2em] px-2 py-0.5 border border-border rounded-full">
                    {typeLabel}
                  </span>
                  <span className="font-mono text-[9px] text-muted-foreground">{g.uniqueCode}</span>
                </div>
                <Link
                  to={lovableInvitePublic(g.token)}
                  className="inline-block mt-2 text-[10px] uppercase tracking-[0.2em] text-muted-foreground hover:text-foreground"
                >
                  Voir le lien invité →
                </Link>
              </li>
            );
          })}
        </ul>
        </AsyncSection>
      </div>
    </div>
  );
}

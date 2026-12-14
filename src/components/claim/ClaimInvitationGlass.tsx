import { formatClaimParts } from '@/services/public-claim.service';

type Props = {
  title: string;
  startsAt?: string | null;
  location?: string | null;
  coverUrl?: string | null;
  compact?: boolean;
};

/** Affiche d’invitation, le même visage que le visuel de création. */
export function ClaimInvitationGlass({ title, startsAt, location, coverUrl, compact = false }: Props) {
  const parts = formatClaimParts(startsAt ?? null);
  const photo = coverUrl?.trim() || '';

  if (compact) {
    return (
      <section className="relative flex min-h-0 flex-1 flex-col overflow-hidden rounded-[26px] bg-[#1A2744] px-3 pb-3 pt-3 shadow-[0_20px_45px_rgba(0,0,0,0.38)]">
        {photo ? (
          <img
            src={photo}
            alt=""
            className="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover opacity-40 blur-2xl"
          />
        ) : null}
        <div className="relative flex min-h-0 flex-1 flex-col rounded-[20px] border border-white/30 bg-[rgba(18,28,48,0.56)] p-3 backdrop-blur-md">
          <div className="flex shrink-0 items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <img src="/brand/invora-symbole-blanc.png" alt="" className="h-4 w-4 object-contain" />
              <p className="font-mono text-[10px] tracking-[0.22em] text-[#D7E4FF]">INVITATION</p>
            </div>
            {parts ? (
              <span className="rounded-full border border-white/15 bg-white/10 px-2.5 py-0.5 font-mono text-[10px] tracking-wider text-white">
                {parts.chip}
              </span>
            ) : null}
          </div>

          <div className="relative mt-2.5 min-h-[140px] flex-1 overflow-hidden rounded-2xl border border-white/30">
            {photo ? (
              <img src={photo} alt="" className="h-full w-full object-cover" />
            ) : (
              <div className="h-full w-full bg-gradient-to-br from-[#243656] to-[#101820]" />
            )}
            {parts ? (
              <div className="absolute bottom-2.5 right-2.5 flex h-[62px] w-[62px] flex-col items-center justify-center rounded-full bg-white text-[#1A2744] shadow-lg">
                <span className="text-[22px] font-semibold leading-none">{parts.day}</span>
                <span className="font-mono text-[8.5px] tracking-[0.14em]">{parts.month}</span>
              </div>
            ) : null}
          </div>

          <div className="mt-3 shrink-0 text-center">
            <div className="flex items-center justify-center gap-2">
              <span className="h-px w-8 bg-[#9DB4FF]" />
              <p className="font-mono text-[9.5px] tracking-[0.26em] text-[#9DB4FF]">À VOS AGENDAS</p>
              <span className="h-px w-8 bg-[#9DB4FF]" />
            </div>
            <h2 className="mt-1.5 line-clamp-2 text-[24px] font-semibold leading-7 text-white">{title}</h2>
          </div>

          <div className="mt-2.5 grid shrink-0 grid-cols-[1.15fr_0.65fr_1.2fr] gap-1.5">
            <GlassChip label="DATE" value={parts?.dateLong || '—'} />
            <GlassChip label="HEURE" value={parts?.time || '—'} />
            <GlassChip label="LIEU" value={location?.trim() || '—'} />
          </div>
        </div>
        <p className="relative mt-2 shrink-0 text-center font-mono text-[9.5px] tracking-[0.28em] text-white/70">
          VIA INVORA
        </p>
      </section>
    );
  }

  return (
    <section className="relative overflow-hidden rounded-[28px] bg-[#1A2744] px-3 pb-4 pt-3 shadow-[0_24px_50px_rgba(0,0,0,0.35)]">
      {photo ? (
        <img src={photo} alt="" className="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover opacity-40 blur-2xl" />
      ) : null}
      <div className="relative rounded-[22px] border border-white/30 bg-[rgba(18,28,48,0.55)] p-3.5 backdrop-blur-md">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <img src="/brand/invora-symbole-blanc.png" alt="" className="h-4 w-4 object-contain" />
            <p className="font-mono text-[10px] tracking-[0.22em] text-[#D7E4FF]">INVITATION</p>
          </div>
          {parts ? (
            <span className="rounded-full border border-white/15 bg-white/10 px-2.5 py-1 font-mono text-[10px] tracking-wider text-white">
              {parts.chip}
            </span>
          ) : null}
        </div>

        <div className="relative mt-3 overflow-hidden rounded-2xl border border-white/30">
          {photo ? (
            <img src={photo} alt="" className="aspect-[1.15] w-full object-cover" />
          ) : (
            <div className="aspect-[1.15] w-full bg-gradient-to-br from-[#243656] to-[#101820]" />
          )}
          {parts ? (
            <div className="absolute bottom-3 right-3 flex h-[72px] w-[72px] flex-col items-center justify-center rounded-full bg-white text-[#1A2744] shadow-lg">
              <span className="text-[26px] font-semibold leading-none">{parts.day}</span>
              <span className="font-mono text-[9px] tracking-[0.16em]">{parts.month}</span>
            </div>
          ) : null}
        </div>

        <div className="mt-4 text-center">
          <div className="flex items-center justify-center gap-2">
            <span className="h-px w-8 bg-[#9DB4FF]" />
            <p className="font-mono text-[10px] tracking-[0.28em] text-[#9DB4FF]">À VOS AGENDAS</p>
            <span className="h-px w-8 bg-[#9DB4FF]" />
          </div>
          <h2 className="mt-2 text-[28px] font-semibold leading-8 text-white">{title}</h2>
        </div>

        <div className="mt-3 grid grid-cols-[1.1fr_0.7fr_1.3fr] gap-1.5">
          <GlassChip label="DATE" value={parts?.dateLong || '—'} />
          <GlassChip label="HEURE" value={parts?.time || '—'} />
          <GlassChip label="LIEU" value={location?.trim() || '—'} />
        </div>
      </div>
      <p className="relative mt-3 text-center font-mono text-[10px] tracking-[0.28em] text-white/70">VIA INVORA</p>
    </section>
  );
}

function GlassChip({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0 rounded-2xl border border-white/10 bg-white/10 px-2 py-2">
      <p className="font-mono text-[8px] tracking-[0.16em] text-white/60">{label}</p>
      <p className="truncate text-[11px] font-semibold text-white">{value}</p>
    </div>
  );
}

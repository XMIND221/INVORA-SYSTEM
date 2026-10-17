import { useEffect, useState } from 'react';
import { InvoraSealQr } from '@/components/invora/InvoraSealQr';
import { renderQrDataUrl } from '@/features/engines/qr.engine';
import {
  accessFondSrc,
  holderInitials,
  officialAccessForPass,
} from '@/lib/access-catalog/resolve';

type Props = {
  accessLabel: string;
  eventTitle: string;
  eventWhen: string;
  holderName: string;
  serial: string;
  qrPayload: string;
};

const QR_SIZE = 156;

/** Pass officiel v3 — même langage visuel que l’app (AccessPass). */
export function OfficialAccessPassWeb({
  accessLabel,
  eventTitle,
  eventWhen,
  holderName,
  serial,
  qrPayload,
}: Props) {
  const type = officialAccessForPass(accessLabel);
  const t = type.tokens;
  const [qrSrc, setQrSrc] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    void renderQrDataUrl(qrPayload || serial || 'INVORA:PREVIEW').then((url) => {
      if (!cancelled) setQrSrc(url);
    });
    return () => {
      cancelled = true;
    };
  }, [qrPayload, serial]);

  const stops = t.passBg
    .map((color, i) => {
      const loc = t.passBgLocations[i];
      return loc != null ? `${color} ${Math.round(loc * 100)}%` : color;
    })
    .join(', ');

  return (
    <article
      className="relative overflow-hidden text-left"
      style={{
        borderRadius: 30,
        padding: 1.5,
        background: `linear-gradient(135deg, ${t.rimHi}, ${t.rimLo}, rgba(255,255,255,0.06), ${t.rimHi})`,
        boxShadow: `0 16px 40px ${type.color}40`,
      }}
    >
      <div
        className="relative overflow-hidden"
        style={{
          borderRadius: 28.5,
          background: `linear-gradient(180deg, ${stops})`,
        }}
      >
        <img
          src={accessFondSrc(type)}
          alt=""
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-70"
          style={{ objectPosition: 'center 12%' }}
        />
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background: `linear-gradient(180deg, ${t.passBg[0]}99 0%, ${t.passBg[1]}66 34%, ${t.passBg[2]}40 58%, ${t.passBg[1]}73 82%, ${t.passBg[2]}d8 100%)`,
          }}
        />
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-[220px]"
          style={{
            background: `radial-gradient(85% 100% at 50% 0%, ${type.color}33 0%, transparent 70%)`,
          }}
        />
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[320px]"
          style={{
            background: `radial-gradient(70% 80% at 50% 70%, ${type.color}2e 0%, transparent 74%)`,
          }}
        />

        <div className="relative z-[1] space-y-[18px] px-[22px] pb-5 pt-[22px]">
          <div className="flex items-center justify-between gap-2.5">
            <div className="flex items-center gap-2.5">
              <img src="/brand/invora-symbole-blanc.png" alt="" className="h-[22px] w-[22px] object-contain" />
              <div>
                <p className="text-[13px] font-bold tracking-[0.22em] text-white">INVORA</p>
                <p className="font-mono text-[9px] tracking-[0.23em]" style={{ color: t.ink }}>
                  VERIFIED ACCESS
                </p>
              </div>
            </div>
            <span className="rounded-lg border border-white/20 px-2 py-1 font-mono text-[10px] tracking-[0.12em] text-white/70">
              v3.0
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            <span
              className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 font-mono text-[10.5px] tracking-[0.15em]"
              style={{ background: t.tint, borderColor: t.rimLo, color: t.ink }}
            >
              <span className="h-1.5 w-1.5 rounded-full" style={{ background: t.ink }} />
              {type.label}
            </span>
            <span className="rounded-full border border-white/20 px-2.5 py-1.5 font-mono text-[10.5px] tracking-[0.15em] text-white/80">
              ZONE {type.zone}
            </span>
          </div>

          <div className="flex items-center gap-3.5">
            <div
              className="flex h-[58px] w-[58px] shrink-0 items-center justify-center rounded-[18px] border"
              style={{ background: t.tint, borderColor: t.rimLo, boxShadow: `0 0 13px ${type.color}59` }}
            >
              <svg width={28} height={28} viewBox="0 0 24 24" fill="none">
                <path d={type.icon} stroke={t.ink} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <div className="min-w-0">
              <h2 className="text-[32px] font-semibold leading-none tracking-tight text-white">{type.name}</h2>
              <p className="mt-1 font-mono text-[10px] tracking-[0.2em] text-white/60">PASS N° {type.num}</p>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between font-mono text-[10px] tracking-[0.2em] text-white/55">
              <span>NIVEAU D’ACCÈS</span>
              <span style={{ color: t.ink }}>
                LVL {type.level} · {type.tier}
              </span>
            </div>
            <div className="flex gap-1.5">
              {[1, 2, 3, 4, 5].map((k) => (
                <span
                  key={k}
                  className="h-1.5 flex-1 rounded-full"
                  style={{ background: k <= type.level ? t.barOn : 'rgba(255,255,255,0.1)' }}
                />
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-white/[0.09] bg-white/[0.045] px-[15px] py-[13px]">
            <p className="font-mono text-[9.5px] tracking-[0.21em] text-white/50">ÉVÉNEMENT</p>
            <p className="mt-1 text-[17px] font-semibold text-white">{eventTitle}</p>
            {eventWhen ? <p className="mt-0.5 text-[13px] text-white/70">{eventWhen}</p> : null}
          </div>

          <div className="flex items-center gap-3">
            <div
              className="flex h-10 w-10 items-center justify-center rounded-full border text-[14px] font-bold"
              style={{ background: t.tint, borderColor: t.rimLo, color: t.ink }}
            >
              {holderInitials(holderName)}
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-mono text-[9.5px] tracking-[0.21em] text-white/50">TITULAIRE</p>
              <p className="truncate text-[16px] font-semibold text-white">{holderName}</p>
            </div>
            <span className="font-mono text-[9.5px] tracking-[0.17em] text-white/55">NOMINATIF</span>
          </div>

          <div
            className="h-px w-full"
            style={{ background: `linear-gradient(90deg, transparent, ${t.ink}, ${t.rimHi}, ${t.ink}, transparent)` }}
          />

          <div className="flex justify-center py-1">
            <div
              className="flex items-center justify-center overflow-hidden rounded-full border-[3px]"
              style={{
                width: 184,
                height: 184,
                background: '#F6F4EF',
                borderColor: t.ink,
                boxShadow: `0 0 22px ${t.ink}66`,
              }}
            >
              {qrSrc ? <InvoraSealQr src={qrSrc} size={QR_SIZE} accent={t.ink} label={false} /> : null}
            </div>
          </div>

          <div className="flex gap-2 rounded-2xl border border-white/10 bg-white/[0.045] px-3.5 py-3 font-mono text-[12px] text-white">
            <div className="flex-1">
              <p className="text-[9px] tracking-[0.18em] text-white/50">SÉRIE</p>
              <p className="mt-1 break-all">{serial}</p>
            </div>
            <div className="flex-1 text-center">
              <p className="text-[9px] tracking-[0.18em] text-white/50">STATUT</p>
              <p className="mt-1 text-[#34D399]">ACTIF</p>
            </div>
            <div className="flex-1 text-right">
              <p className="text-[9px] tracking-[0.18em] text-white/50">SÉCURITÉ</p>
              <p className="mt-1">CHIFFRÉ</p>
            </div>
          </div>

          <div className="space-y-2 border-t border-white/10 pt-3.5 text-center">
            <p className="font-mono text-[8.5px] tracking-[0.27em] text-white/55">THE NEW ERA OF DIGITAL ACCESS</p>
          </div>
        </div>
      </div>
    </article>
  );
}

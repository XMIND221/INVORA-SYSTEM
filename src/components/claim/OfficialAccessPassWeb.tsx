import type React from 'react';
import { useMemo, useRef, useState } from 'react';
import { buildMedallionQr } from '@/lib/invora-medallion-qr';
import {
  accessQrCardForWeb,
  inviteLineForWeb,
  parseWebCreateMeta,
} from '@/lib/access-qr-cards';
import { findOfficialAccess, type AccessTypeV3 } from '@/lib/access-catalog/resolve';
import { AccessPassCardWeb } from '@/components/claim/AccessPassCardWeb';
import { WaxSealWeb } from '@/components/claim/WaxSealWeb';

type Props = {
  accessLabel: string;
  eventTitle: string;
  eventWhen: string;
  eventDate?: string | null;
  eventTime?: string | null;
  eventStartsAt?: string | null;
  eventLocation?: string | null;
  eventDescription?: string | null;
  holderName: string;
  reference?: string | null;
  qrPayload: string;
  eventCategory?: string | null;
  /** Typographie du cuir (par défaut : celle choisie pour INVORA). */
  leatherTypo?: LeatherTypo;
};

/** Typographies « royales » de la carte (chargées dans index.html). */
const PLAYFAIR = "'Playfair Display', Georgia, serif";

/** Typographie des textes posés sur le cuir (nom de l’accès, phrase d’invitation, consigne). */
export type LeatherTypo = {
  name: React.CSSProperties;
  line: React.CSSProperties;
  caption: React.CSSProperties;
};

/** Typographie « Sacre » choisie par le fondateur : petites capitales gravées + écriture anglaise. */
const SACRE_CAPS = "'Cormorant SC', 'Cormorant Garamond', Georgia, serif";
const SACRE_SCRIPT = "'Great Vibes', 'Playfair Display', cursive";

export const LEATHER_TYPO_DEFAULT: LeatherTypo = {
  name: { fontFamily: SACRE_CAPS, fontWeight: 700, fontSize: '9cqw', lineHeight: 1.05, letterSpacing: '0.16em' },
  line: { fontFamily: SACRE_SCRIPT, fontSize: '6.6cqw', lineHeight: 1.2 },
  caption: { fontFamily: SACRE_CAPS, fontWeight: 600, fontSize: '3.9cqw', lineHeight: 1.3, letterSpacing: '0.14em' },
};

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];

const HOST_LABEL: Record<string, string> = {
  mariage: 'Les mariés',
  bapteme: 'L’enfant',
  ceremonie_religieuse: 'L’enfant',
  anniversaire: 'La fête',
  concert: 'À l’affiche',
  festival: 'À l’affiche',
  spectacle: 'À l’affiche',
  showcase: 'À l’affiche',
  projection: 'À l’affiche',
  sport: 'La rencontre',
};

function accentOf(type: AccessTypeV3 | null): string {
  if (!type) return '#B3A2DB';
  return type.color || type.tokens.ink;
}

function formatLongWhen(startsAt?: string | null, fallbackDate?: string | null, fallbackTime?: string | null): string {
  if (startsAt) {
    const parsed = new Date(startsAt);
    if (!Number.isNaN(parsed.getTime())) {
      const rawDay = parsed.toLocaleDateString('fr-FR', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        timeZone: 'UTC', // heure de Dakar (UTC+0)
      });
      const day = rawDay.charAt(0).toUpperCase() + rawDay.slice(1);
      const hour = parsed.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', timeZone: 'UTC' });
      return hour ? `${day}, à ${hour}` : day;
    }
  }
  const d = fallbackDate?.trim() || '';
  const t = fallbackTime?.trim() || '';
  if (d && t) return `${d}, à ${t}`;
  return d || t;
}

/** Jour (AAAA-MM-JJ) et heure (HH:MM) de l’événement, heure de Dakar (UTC+0). */
function dayAndHour(startsAt?: string | null, fallbackDate?: string | null, fallbackTime?: string | null) {
  if (startsAt) {
    const d = new Date(startsAt);
    if (!Number.isNaN(d.getTime())) {
      const iso = d.toISOString();
      return { day: iso.slice(0, 10), hour: iso.slice(11, 16) };
    }
  }
  const day = /^\d{4}-\d{2}-\d{2}/.test(fallbackDate ?? '') ? (fallbackDate as string).slice(0, 10) : '';
  return { day, hour: fallbackTime?.trim() || '' };
}

/**
 * Fiche d’accès reçue : même rendu que la fenêtre d’aperçu de l’organisateur dans l’app
 * (apps/mobile/components/create/InvoraAccessSheet.tsx) : carte d’accès, bouton lavande,
 * puis carte en cuir avec sceau de cire, et QR au verso.
 */
export function OfficialAccessPassWeb({
  accessLabel,
  eventTitle,
  eventDate,
  eventTime,
  eventStartsAt,
  eventLocation,
  eventDescription,
  holderName,
  reference,
  qrPayload,
  eventCategory,
  leatherTypo = LEATHER_TYPO_DEFAULT,
}: Props) {
  const type = findOfficialAccess(accessLabel);
  const accessName = type?.name || accessLabel || 'Accès';
  const accent = accentOf(type);
  const isVip = type?.key === 'vip' || type?.key === 'vvip';
  const meta = useMemo(() => parseWebCreateMeta(eventDescription), [eventDescription]);
  const categorySlug = meta.categorySlug || eventCategory || '';
  const categoryLabel = meta.categoryLabel || '';

  const card = useMemo(
    () =>
      accessQrCardForWeb({
        categoryLabel,
        categorySlug,
        title: eventTitle,
      }),
    [categoryLabel, categorySlug, eventTitle],
  );

  const zones = type?.zones?.filter(Boolean) ?? [];
  const perks = type?.perks?.filter(Boolean) ?? [];
  const names = [meta.celebrant1, meta.celebrant2].filter(Boolean) as string[];
  const hostsLabel = names.length
    ? HOST_LABEL[categorySlug.toLowerCase()] ?? 'À l’honneur'
    : meta.organizer
      ? 'Organisé par'
      : '';
  const hosts = names.length ? names.join(' et ') : meta.organizer ?? '';
  const whenLong = formatLongWhen(eventStartsAt, eventDate, eventTime);
  const place = eventLocation?.trim() || '';
  const noteLines = (meta.guestNotes ?? '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
  const hasBrief = Boolean(eventTitle || meta.subtitle || hosts || whenLong || place || noteLines.length);
  const cardWhen = dayAndHour(eventStartsAt, eventDate, eventTime);

  const [showQrCard, setShowQrCard] = useState(false);
  const [face, setFace] = useState<'back' | 'front'>('back');
  const cardTopRef = useRef<HTMLDivElement | null>(null);

  function openCard() {
    setFace('back');
    setShowQrCard(true);
    window.scrollTo(0, 0);
  }

  return (
    <div
      ref={cardTopRef}
      className="overflow-hidden rounded-[28px] bg-[#161B24] px-3.5 pb-6 pt-3.5"
      style={{
        border: `1px solid ${isVip ? 'rgba(157,136,230,0.16)' : 'rgba(233,235,239,0.06)'}`,
      }}
    >

      {showQrCard ? (
        <div>
          <FlippingPassWeb
            face={face}
            onToggle={() => setFace((prev) => (prev === 'back' ? 'front' : 'back'))}
            cardFrontSrc={card.frontSrc}
            cardBackSrc={card.backSrc}
            cardLabel={card.label}
            eventTitle={eventTitle}
            accessName={accessName}
            accent={accent}
            holderName={holderName}
            eventDate={eventDate}
            eventTime={eventTime}
            eventLocation={place}
            inviteLine={inviteLineForWeb(categorySlug, categoryLabel)}
            typo={leatherTypo}
            reference={reference?.trim() || ''}
            qrPayload={qrPayload || 'INVORA'}
          />
          <p className="mt-3.5 text-center text-xs text-[#98A1AF]">
            Brisez le sceau : votre QR apparaît. Présentez-le à l’entrée.
          </p>
          <button
            type="button"
            className="mx-auto mt-4 block rounded-full border border-[#E9EBEF]/15 bg-[#1B212C] px-4 py-2 text-xs font-medium text-[#E9EBEF]"
            onClick={() => {
              setShowQrCard(false);
              window.scrollTo(0, 0);
            }}
          >
            Voir les détails de mon accès
          </button>
        </div>
      ) : (
        <>
          <button
            type="button"
            className="mx-auto block w-full max-w-[310px] text-left"
            aria-label={`Voir la carte ${accessName}`}
            onClick={openCard}
          >
            {type ? (
              <AccessPassCardWeb
                type={type}
                name={accessName}
                count={1}
                unit="place"
                eventTitle={eventTitle || categoryLabel || undefined}
                eventDate={cardWhen.day}
                eventTime={cardWhen.hour}
                eventPlace={place}
              />
            ) : (
              <CustomFace name={accessName} />
            )}
          </button>
          <p className="mt-3.5 text-center text-xs text-[#98A1AF]">Votre accès est prêt.</p>
          <button
            type="button"
            onClick={openCard}
            className="mx-auto mt-3.5 flex items-center gap-2 rounded-full bg-[#CFC3FA] px-[22px] py-3 text-sm font-semibold text-[#1A1408]"
          >
            Voir ma carte d’accès
            <span className="text-[15px]">›</span>
          </button>

          <div className="px-2 pt-5 text-center">
        <div className="flex items-center justify-center gap-2.5">
          <span className="h-px w-[34px]" style={{ background: accent, opacity: 0.7 }} />
          <Diamond color={accent} />
          <span className="h-px w-[34px]" style={{ background: accent, opacity: 0.7 }} />
        </div>
        <p className="mt-3 text-[10.5px] font-bold tracking-[0.28em]" style={{ color: accent }}>
          {(type?.name || accessName).toUpperCase()}
        </p>
        <h2 className="mt-1.5 text-[25px] font-medium leading-[30px] tracking-[0.14em] text-[#E9EBEF]">
          {type?.label || `ACCÈS ${accessName.toUpperCase()}`}
        </h2>
        {type?.description ? (
          <p className="mx-auto mt-2.5 max-w-[270px] text-sm leading-[22px] text-[#98A1AF]">
            {type.description}
          </p>
        ) : null}

        {hasBrief ? (
          <div className="mt-5 border-t border-[#E9EBEF]/[0.08] pt-5">
            <p className="text-[9.5px] font-bold tracking-[0.26em] text-[#98A1AF]">L’ÉVÉNEMENT</p>
            {eventTitle ? (
              <p className="mt-3 text-[22px] font-medium leading-7 text-[#E9EBEF]">{eventTitle}</p>
            ) : null}
            {meta.subtitle ? (
              <p className="mt-1.5 font-serif text-[15px] italic leading-[21px] text-[#C9CDD6]">
                {meta.subtitle}
              </p>
            ) : null}
            {hosts ? (
              <div className="mt-4">
                <p className="text-[9px] tracking-[0.16em]" style={{ color: accent }}>
                  {hostsLabel.toUpperCase()}
                </p>
                <p className="mt-1 text-[15px] font-medium leading-[21px] text-[#E9EBEF]">{hosts}</p>
              </div>
            ) : null}
            {whenLong ? (
              <div className="mt-3.5">
                <p className="text-[9px] tracking-[0.16em]" style={{ color: accent }}>
                  QUAND
                </p>
                <p className="mt-1 text-[15px] font-medium leading-[21px] text-[#E9EBEF]">{whenLong}</p>
              </div>
            ) : null}
            {place ? (
              <div className="mt-3.5">
                <p className="text-[9px] tracking-[0.16em]" style={{ color: accent }}>
                  OÙ
                </p>
                <p className="mt-1 text-[15px] font-medium leading-[21px] text-[#E9EBEF]">{place}</p>
              </div>
            ) : null}
            {noteLines.length ? (
              <div className="mt-3.5">
                <p className="text-[9px] tracking-[0.16em]" style={{ color: accent }}>
                  À SAVOIR
                </p>
                {noteLines.map((note, idx) => (
                  <p key={`${idx}-${note}`} className="mt-1.5 text-sm leading-5 text-[#C9CDD6]">
                    {note}
                  </p>
                ))}
              </div>
            ) : null}
          </div>
        ) : null}

        {zones.length ? (
          <div className="mt-5 flex flex-wrap justify-center gap-1.5">
            {zones.map((zone) => (
              <span
                key={zone}
                className="inline-flex h-[30px] items-center rounded-full border border-[#E9EBEF]/10 bg-[#1B212C] px-3 text-[11.5px] font-semibold text-[#E9EBEF]"
              >
                {zone}
              </span>
            ))}
          </div>
        ) : null}

        {perks.length ? (
          <div className="mt-6 border-t border-[#E9EBEF]/[0.08] pt-5 text-left">
            <p className="text-center text-[9.5px] font-bold tracking-[0.26em] text-[#98A1AF]">
              PRIVILÈGES
            </p>
            <div className="mt-2.5">
              {perks.map((perk, i) => (
                <div
                  key={perk}
                  className="flex items-center gap-3.5 py-2.5"
                  style={{
                    borderTop: i === 0 ? 'none' : '1px solid rgba(233,235,239,0.08)',
                  }}
                >
                  <span className="w-[26px] text-center text-xs font-medium" style={{ color: accent }}>
                    {ROMAN[i] ?? String(i + 1)}
                  </span>
                  <span className="flex-1 text-sm font-medium text-[#E9EBEF]">{perk}</span>
                </div>
              ))}
            </div>
          </div>
        ) : null}
          </div>
        </>
      )}
    </div>
  );
}

function FlippingPassWeb({
  face,
  onToggle,
  cardFrontSrc,
  cardBackSrc,
  cardLabel,
  eventTitle,
  accessName,
  accent,
  holderName,
  eventDate,
  eventTime,
  eventLocation,
  inviteLine,
  typo,
  reference,
  qrPayload,
}: {
  face: 'back' | 'front';
  onToggle: () => void;
  cardFrontSrc: string;
  cardBackSrc: string;
  cardLabel: string;
  eventTitle: string;
  accessName: string;
  accent: string;
  holderName: string;
  eventDate?: string | null;
  eventTime?: string | null;
  eventLocation: string;
  inviteLine: string;
  typo: LeatherTypo;
  reference: string;
  qrPayload: string;
}) {
  const [flipping, setFlipping] = useState(false);

  const guest = holderName?.trim() || 'Invité';
  const facts = [
    { label: 'INVITÉ', value: guest },
    { label: 'ACCÈS', value: accessName },
    { label: 'DATE', value: eventDate && eventDate !== '—' ? eventDate : '' },
    { label: 'HEURE', value: eventTime?.trim() || '' },
  ].filter((item) => item.value);

  function handleFlip() {
    if (flipping) return;
    setFlipping(true);
    window.setTimeout(() => {
      onToggle();
      window.setTimeout(() => setFlipping(false), 220);
    }, 220);
  }

  return (
    <button
      type="button"
      onClick={handleFlip}
      aria-pressed={face === 'front'}
      aria-label={
        face === 'back'
          ? `${cardLabel}, toucher pour voir votre accès`
          : `${cardLabel}, retourner la carte`
      }
      className="relative mx-auto block w-full max-w-[330px] select-none overflow-hidden text-left focus:outline-none"
      style={{
        aspectRatio: '610 / 1000',
        containerType: 'inline-size',
        transform: flipping ? 'scaleX(0)' : 'scaleX(1)',
        transition: 'transform 220ms cubic-bezier(0.4, 0, 0.2, 1)',
      }}
    >
      <img
        src={cardFrontSrc}
        alt=""
        className="pointer-events-none absolute inset-0 h-full w-full object-contain"
        style={{ opacity: face === 'front' ? 1 : 0 }}
      />
      <img
        src={cardBackSrc}
        alt=""
        className="pointer-events-none absolute inset-0 h-full w-full object-contain"
        style={{ opacity: face === 'back' ? 1 : 0 }}
      />

      {/* Face avant (QR) : même mise en page que l’app. */}
      <div
        className="pointer-events-none absolute left-[14%] right-[14%] top-[25%] bottom-[19%] flex flex-col items-center text-center"
        style={{ opacity: face === 'front' ? 1 : 0 }}
      >
        <h3
          className="w-full truncate italic text-[#F6E7C1]"
          style={{ fontFamily: PLAYFAIR, fontSize: '6.8cqw', lineHeight: 1.15 }}
        >
          {eventTitle || 'Événement'}
        </h3>
        <p
          className="mt-[1cqw] w-full truncate font-semibold"
          style={{ color: accent, fontSize: '3.4cqw', letterSpacing: '0.15em' }}
        >
          {accessName.toUpperCase()}
        </p>
        <div className="mt-[2.4cqw]" style={{ width: '40cqw', height: '40cqw' }}>
          <MedallionQr value={qrPayload} size="100%" accent={accent} />
        </div>
        {facts.length ? (
          <div className="mt-[2.6cqw] grid w-full grid-cols-2">
            {facts.map((item) => (
              <div key={item.label} className="min-w-0 px-1 py-[0.9cqw]">
                <p style={{ color: accent, fontSize: '2.5cqw', letterSpacing: '0.14em' }}>{item.label}</p>
                <p className="truncate font-semibold text-[#F8F1DE]" style={{ fontSize: '3.7cqw', lineHeight: 1.3 }}>
                  {item.value}
                </p>
              </div>
            ))}
          </div>
        ) : null}
        {eventLocation ? (
          <p className="mt-[0.6cqw] w-full truncate text-[#C9CDD6]" style={{ fontSize: '3.7cqw', lineHeight: 1.3 }}>
            {eventLocation}
          </p>
        ) : null}
        <p className="mt-[1.8cqw]" style={{ fontFamily: PLAYFAIR, fontSize: '3.4cqw', color: accent }}>
          Présentez ce QR à l’entrée
        </p>
        {reference ? (
          <p
            className="mt-auto w-full truncate font-mono text-[#AEB4BF]"
            style={{ fontSize: '2.6cqw', letterSpacing: '0.08em' }}
          >
            Code · {reference}
          </p>
        ) : null}
      </div>

      {/* Face cuir (affichée en premier) : nom de l’accès et sceau de cire, comme dans l’app.
          Le bloc commence sous l’anneau de la sangle ; plaques sombres pour lire sur le cuir. */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{ opacity: face === 'back' ? 1 : 0 }}
      >
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(52% 44% at 50% 56%, rgba(8,8,10,0.78) 0%, rgba(8,8,10,0.5) 45%, rgba(8,8,10,0.18) 78%, rgba(8,8,10,0) 100%)',
          }}
        />
        <div className="absolute left-[13%] right-[13%] top-[29%] bottom-[11%] flex flex-col items-center justify-between text-center">
          <div className="w-full rounded-[4cqw] px-[3cqw] py-[2.2cqw]" style={{ background: 'rgba(8,9,14,0.62)', backdropFilter: 'blur(2px)' }}>
            <p
              className="w-full break-words"
              style={{
                ...typo.name,
                color: '#FFF3D6',
                textShadow: '0 1px 2px rgba(0,0,0,0.9), 0 0 10px rgba(0,0,0,0.6)',
              }}
            >
              {accessName}
            </p>
            <p
              className="mt-[1.4cqw]"
              style={{
                ...typo.line,
                color: '#E4DCF6',
                textShadow: '0 1px 2px rgba(0,0,0,0.9)',
              }}
            >
              {inviteLine}
            </p>
          </div>
          <WaxSealWeb size="40cqw" tone={accent} />
          <p
            className="rounded-full px-[4cqw] py-[1.6cqw]"
            style={{
              ...typo.caption,
              color: '#F3EEFB',
              background: 'rgba(8,9,14,0.66)',
              textShadow: '0 1px 2px rgba(0,0,0,0.9)',
            }}
          >
            Brisez le sceau pour voir votre accès
          </p>
        </div>
      </div>
    </button>
  );
}

/** Logo INVORA « (|) » vectoriel, pour le centre du QR. */
function InvoraMark({ r, color }: { r: number; color: string }) {
  const a = r * 0.6;
  const w = r * 0.2;
  const arc = (side: 1 | -1) => {
    const x0 = side * a * Math.cos((62 * Math.PI) / 180);
    const y0 = a * Math.sin((62 * Math.PI) / 180);
    return `M${x0} ${-y0}A${a} ${a} 0 0 ${side === 1 ? 1 : 0} ${x0} ${y0}`;
  };
  return (
    <g fill="none" stroke={color} strokeWidth={w} strokeLinecap="butt">
      <path d={arc(-1)} />
      <path d={arc(1)} />
      <line x1={0} y1={-r * 0.72} x2={0} y2={r * 0.72} strokeLinecap="round" />
    </g>
  );
}

/**
 * QR d'entrée « médaillon » : code lisible inscrit dans un disque, logo INVORA
 * au centre. Géométrie et règles de lisibilité : src/lib/invora-medallion-qr.ts.
 */
function MedallionQr({ value, size, accent }: { value: string; size: number | string; accent: string }) {
  const g = useMemo(() => buildMedallionQr(value), [value]);
  return (
    <svg
      width={size}
      height={size}
      viewBox={g.viewBox}
      role="img"
      aria-label="QR d’entrée"
      shapeRendering="geometricPrecision"
      style={{ display: 'block' }}
    >
      <circle r={g.radius} fill="#FFFFFF" />
      <circle r={g.radius - 0.3} fill="none" stroke={accent} strokeWidth={0.45} />
      <path d={g.ornament} fill="#0B0E13" />
      <path d={g.data} fill="#0B0E13" />
      <path d={g.eyes} fill="#0B0E13" fillRule="evenodd" />
      <circle r={g.logoRadius} fill="#0B0E13" />
      <circle r={g.logoRadius - 0.45} fill="none" stroke={accent} strokeWidth={0.22} />
      <InvoraMark r={g.logoRadius * 0.78} color="#EBD394" />
    </svg>
  );
}

function Diamond({ color }: { color: string }) {
  return (
    <svg width="9" height="9" viewBox="0 0 8 8" aria-hidden>
      <path d="M4 0L8 4L4 8L0 4Z" fill={color} />
    </svg>
  );
}

function CustomFace({ name }: { name: string }) {
  return (
    <article className="flex aspect-[1.55] w-full items-end rounded-[26px] bg-[#1C1F25] p-4">
      <p className="text-lg tracking-[0.14em] text-[#E9EBEF]">{name.toUpperCase()}</p>
    </article>
  );
}

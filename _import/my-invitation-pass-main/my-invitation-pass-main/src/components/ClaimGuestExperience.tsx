import { useMemo, useState, type ReactNode, type RefObject } from "react";
import { ClaimAccessTile } from "@/components/ClaimAccessTile";
import { OfficialAccessPassV3 } from "@/components/OfficialAccessPassV3";
import { buildPassStory } from "@/lib/pass-story/build";
import type { PassStoryInput } from "@/lib/pass-story/types";
import { officialAccessForPass } from "@/lib/access-v3/resolve";

type Props = {
  accessLabel: string;
  eventTitle: string;
  eventWhen: string;
  eventWhere: string;
  holderName: string;
  serial: string;
  qrPayload: string;
  story: PassStoryInput;
  cardRef: RefObject<HTMLDivElement | null>;
  actions: ReactNode;
  appLink: ReactNode;
  seatPicker?: ReactNode;
  seatLabel?: string | null;
};

export function ClaimCoverShell({
  coverUrl,
  children,
  className,
}: {
  coverUrl?: string | null;
  children: ReactNode;
  className: string;
}) {
  const src = coverUrl?.trim() || null;
  return (
    <div className="claim-cover-shell">
      {src ? (
        <>
          <div className="claim-cover-photo" aria-hidden>
            <img src={src} alt="" />
          </div>
          <div className="claim-cover-scrim" aria-hidden />
        </>
      ) : null}
      <main className={className}>{children}</main>
    </div>
  );
}

/**
 * Même rythme que l’aperçu app étape 6 :
 * tuile → interface de détail (pas de modale, pas de rideau cinéma).
 * Fond = photo de couverture choisie par l’organisateur.
 */
export function ClaimGuestExperience({
  accessLabel,
  eventTitle,
  eventWhen,
  eventWhere,
  holderName,
  serial,
  qrPayload,
  story,
  cardRef,
  actions,
  appLink,
  seatPicker,
  seatLabel,
}: Props) {
  const type = officialAccessForPass(accessLabel);
  const t = type.tokens;
  const [view, setView] = useState<"apercu" | "detail">("apercu");
  const slides = useMemo(
    () => buildPassStory(story).slides.filter((slide) => slide.id !== "card"),
    [story],
  );
  const perks = type.perks.slice(0, 2);
  const coverUrl = story.coverUrl?.trim() || null;

  if (view === "detail") {
    return (
      <ClaimCoverShell
        coverUrl={coverUrl}
        className="invora-claim claim-guest claim-guest--detail mx-auto flex w-full max-w-md flex-col px-5"
      >
        <div className="claim-detail-bar">
          <button type="button" className="claim-back" onClick={() => setView("apercu")}>
            Retour à l’aperçu
          </button>
        </div>

        <div ref={cardRef} className="claim-pass-host">
          <OfficialAccessPassV3
            accessLabel={accessLabel}
            eventTitle={eventTitle}
            eventWhen={[eventWhen, eventWhere].filter(Boolean).join(" · ")}
            holderName={holderName}
            seatLabel={seatLabel}
            serial={serial}
            qrPayload={qrPayload}
          />
        </div>

        <section className="claim-detail-copy">
          <h1>{type.name}</h1>
          <div className="claim-chip-row">
            <span className="claim-chip" style={{ background: t.tint, color: t.ink }}>
              {type.label}
            </span>
            {type.metal ? <span className="claim-chip-line">FINITION {type.metal.label}</span> : null}
          </div>
          <p className="claim-desc">{type.description}</p>
        </section>

        {slides.map((slide) => (
          <section key={slide.id} className="claim-story-block">
            <p className="claim-kicker" style={{ color: t.ink }}>
              {slide.eyebrow}
            </p>
            <h2>{slide.title}</h2>
            {slide.lines.map((line) => (
              <p key={line}>{line}</p>
            ))}
          </section>
        ))}

        <section>
          <p className="claim-kicker">ZONES AUTORISÉES</p>
          <div className="claim-chip-row">
            {type.zones.map((zone) => (
              <span key={zone} className="claim-zone">
                <span className="claim-tile-dot" style={{ background: t.dot }} />
                {zone}
              </span>
            ))}
          </div>
        </section>

        <section>
          <p className="claim-kicker">PRIVILÈGES</p>
          <ul className="claim-perks">
            {type.perks.map((perk) => (
              <li key={perk}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
                  <path
                    d="M20 6 9 17l-5-5"
                    stroke={t.ink}
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                {perk}
              </li>
            ))}
          </ul>
        </section>

        <div className="claim-note">
          <span className="claim-note-dot" style={{ background: t.dot, boxShadow: `0 0 16px ${t.glow}` }} />
          <p>Au contrôle, le scanner affiche cette couleur et votre nom. Une seule entrée par pass.</p>
        </div>

        {seatPicker}
        {actions}
      </ClaimCoverShell>
    );
  }

  return (
    <ClaimCoverShell
      coverUrl={coverUrl}
      className="invora-claim claim-guest mx-auto flex w-full max-w-md flex-col gap-6 px-5 pb-16 pt-8"
    >
      <header className="claim-apercu-head">
        <p className="claim-kicker">Votre accès</p>
        <h1>Aperçu</h1>
        <p>
          {type.name}
          {eventTitle ? ` · ${eventTitle}` : ""}
        </p>
      </header>

      <div className="claim-apercu-board">
        <div className="claim-apercu-tilepad">
          <ClaimAccessTile type={type} onOpen={() => setView("detail")} />
        </div>
        <div className="claim-apercu-body">
          <div>
            <p className="claim-kicker">ÉVÉNEMENT</p>
            <p className="claim-apercu-title">{eventTitle}</p>
            {eventWhen ? <p className="claim-muted">{eventWhen}</p> : null}
            {eventWhere ? <p className="claim-muted">{eventWhere}</p> : null}
            <p className="claim-muted">{holderName} · nominatif</p>
            {seatLabel?.trim() ? <p className="claim-muted">{seatLabel}</p> : null}
          </div>

          <div className="claim-chip-row">
            <span className="claim-chip" style={{ background: t.tint, color: t.ink }}>
              ZONE {type.zone}
            </span>
            {type.metal ? <span className="claim-chip-line">{type.metal.label}</span> : null}
          </div>

          <div>
            <div className="claim-lvl-row">
              <span className="claim-kicker">NIVEAU D’ACCÈS</span>
              <span className="claim-kicker" style={{ color: t.ink }}>
                LVL {type.level} · {type.tier}
              </span>
            </div>
            <div className="claim-bars">
              {[1, 2, 3, 4, 5].map((k) => (
                <span key={k} style={{ background: k <= type.level ? t.barOn : "rgba(255,255,255,0.12)" }} />
              ))}
            </div>
          </div>

          <p className="claim-desc">{type.description}</p>
          {perks.length ? (
            <ul className="claim-perk-mini">
              {perks.map((perk) => (
                <li key={perk}>· {perk}</li>
              ))}
            </ul>
          ) : null}
          <p className="claim-hint">TOUCHER LA TUILE POUR OUVRIR LE PASS</p>
        </div>
      </div>

      {seatPicker}
      {actions}
      {appLink}
    </ClaimCoverShell>
  );
}

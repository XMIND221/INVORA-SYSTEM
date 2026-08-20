import { useCallback, useEffect, useMemo, useRef, useState } from "react";

export type OpeningFamily =
  | "mariage"
  | "bapteme"
  | "anniversaire"
  | "prestige"
  | "business"
  | "culture"
  | "communaute"
  | "education"
  | "institution";

const OPENING_PACKS: Record<OpeningFamily, readonly string[]> = {
  mariage: [
    "/reveals/mariage/01-oriental.png",
    "/reveals/mariage/02-olive-lac.png",
    "/reveals/mariage/03-verre-givre.png",
    "/reveals/mariage/04-arche-couple.png",
    "/reveals/mariage/05-panneau-sunset.png",
  ],
  bapteme: [
    "/reveals/bapteme/01-celeste.png",
    "/reveals/bapteme/02-jardin-eau.png",
    "/reveals/bapteme/03-arche-bois.png",
  ],
  anniversaire: [
    "/reveals/anniversaire/01-hollywood.png",
    "/reveals/anniversaire/02-street.png",
    "/reveals/anniversaire/03-disco.png",
    "/reveals/anniversaire/04-or-creme.png",
    "/reveals/anniversaire/05-vip-lounge.png",
  ],
  prestige: [
    "/reveals/prestige/01-gala-table.png",
    "/reveals/prestige/02-coffre.png",
    "/reveals/prestige/03-lobby.png",
    "/reveals/prestige/04-jardin.png",
    "/reveals/prestige/05-cosmos.png",
  ],
  business: [
    "/reveals/business/01-penthouse.png",
    "/reveals/business/02-reseau.png",
    "/reveals/business/03-cite-or.png",
    "/reveals/business/04-command.png",
    "/reveals/business/05-boardroom.png",
    "/reveals/business/06-auditorium.png",
    "/reveals/business/07-podium.png",
  ],
  culture: [
    "/reveals/culture/01-scene.png",
    "/reveals/culture/02-trone.png",
    "/reveals/culture/03-jardin-nuit.png",
    "/reveals/culture/04-rooftop.png",
    "/reveals/culture/05-galerie-urbaine.png",
    "/reveals/culture/06-musee.png",
  ],
  communaute: [
    "/reveals/communaute/01-conseil.png",
    "/reveals/communaute/02-amphitheatre.png",
    "/reveals/communaute/03-cercle.png",
  ],
  education: [
    "/reveals/education/01-campus.png",
    "/reveals/education/02-diplome.png",
  ],
  institution: [
    "/reveals/institution/01-embleme.png",
    "/reveals/institution/02-inauguration.png",
    "/reveals/institution/03-conseil.png",
  ],
};

type Props = {
  family: OpeningFamily;
  onComplete: () => void;
  guestLabel?: string | null;
};

/** Précharge le pack famille pour afficher l’opening sans attendre le bouton. */
export function prefetchOpeningFamily(family: OpeningFamily | null | undefined): void {
  if (!family || typeof window === "undefined") return;
  for (const url of OPENING_PACKS[family]) {
    const img = new Image();
    img.decoding = "async";
    img.src = url;
  }
  const seal = new Image();
  seal.decoding = "async";
  seal.src = "/brand/invora-icone-app.png";
}

/**
 * Opening cinématique — image d’abord, sceau d’ouverture ensuite.
 */
export function OpeningReveal({ family, onComplete, guestLabel }: Props) {
  const pack = OPENING_PACKS[family];
  const src = useMemo(
    () => pack[Math.floor(Math.random() * pack.length)]!,
    [pack],
  );
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [ready, setReady] = useState(false);
  const [ctaIn, setCtaIn] = useState(false);
  const [leaving, setLeaving] = useState(false);

  const markReady = useCallback(() => {
    setReady((was) => {
      if (was) return was;
      return true;
    });
  }, []);

  useEffect(() => {
    prefetchOpeningFamily(family);
  }, [family]);

  useEffect(() => {
    const el = imgRef.current;
    if (el?.complete && el.naturalWidth > 0) {
      markReady();
    }
  }, [src, markReady]);

  useEffect(() => {
    if (!ready) return;
    const id = window.setTimeout(() => setCtaIn(true), 1100);
    return () => window.clearTimeout(id);
  }, [ready]);

  const finish = useCallback(() => {
    if (leaving) return;
    setLeaving(true);
    window.setTimeout(onComplete, 920);
  }, [leaving, onComplete]);

  return (
    <div
      className={`io-open io-open--${family}${ready ? " is-ready" : ""}${ctaIn ? " is-cta" : ""}${leaving ? " is-out" : ""}`}
    >
      <div className="io-open-veil" aria-hidden />
      <div className="io-open-stage" aria-hidden={!ready}>
        <img
          ref={imgRef}
          className="io-open-art"
          src={src}
          alt=""
          decoding="async"
          fetchPriority="high"
          loading="eager"
          onLoad={markReady}
        />
        <div className="io-open-bloom" />
        <div className="io-open-flare" />
        <div className="io-open-vignette" />
        <div className="io-open-grain" />
        <div className="io-open-curtain" aria-hidden />
      </div>

      <div className="io-open-ui" aria-hidden={!ctaIn}>
        {guestLabel ? <p className="io-open-guest">{guestLabel}</p> : null}
        <button
          type="button"
          className="io-open-seal"
          onClick={finish}
          disabled={!ctaIn || leaving}
          aria-label="Ouvrir mon accès"
        >
          <span className="io-open-seal-orbit" aria-hidden />
          <img
            className="io-open-seal-mark"
            src="/brand/invora-icone-app.png"
            alt=""
            decoding="async"
            draggable={false}
          />
        </button>
        <p className="io-open-hint">Touchez le logo pour révéler votre accès</p>
      </div>
    </div>
  );
}

export function resolveOpeningFamily(
  title: string | null | undefined,
): OpeningFamily | null {
  const t = title ?? "";
  if (/\b(mariage|wedding|mariés|maries|mariée|mariee)\b/i.test(t)) return "mariage";
  if (/\b(baptême|bapteme|baptism|christening)\b/i.test(t)) return "bapteme";
  if (/\b(anniversaire|birthday|anniv)\b/i.test(t)) return "anniversaire";
  if (
    /prestige\s*priv/i.test(t) ||
    /\b(prestige|vvip|cercle\s+exclusif|private\s+access|gala\s+priv)\b/i.test(t)
  ) {
    return "prestige";
  }
  if (
    /\b(business|professionnel|professionnelle|corporate|conférence|conference|séminaire|seminaire|summit|networking)\b/i.test(
      t,
    ) ||
    /business\s*pro/i.test(t)
  ) {
    return "business";
  }
  if (
    /culture\s*&\s*tradition/i.test(t) ||
    /culture\s+tradition/i.test(t) ||
    /\b(culture|tradition|héritage|heritage|folklore|ancestral|africain|africaine|patrimoine)\b/i.test(t)
  ) {
    return "culture";
  }
  if (
    /association\s*(et|&)?\s*communaut/i.test(t) ||
    /\b(association|associations|communauté|communaute|communautaire|ong|solidarité|solidarite|bénévolat|benevolat|collectif)\b/i.test(
      t,
    )
  ) {
    return "communaute";
  }
  if (
    /éducation\s*(et|&)?\s*jeunesse/i.test(t) ||
    /education\s*(et|&)?\s*jeunesse/i.test(t) ||
    /\b(éducation|education|jeunesse|scolaire|étudiant|etudiant|étudiants|etudiants|campus|université|universite|graduation|diplôme|diplome)\b/i.test(
      t,
    )
  ) {
    return "education";
  }
  if (
    /institution\s*offic/i.test(t) ||
    /institutions?\s*offic/i.test(t) ||
    /\b(institution|institutions|officiel|officielle|officiels|officielles|diplomatique|diplomatie|cérémonie\s+officielle|ceremonie\s+officielle|protocole|gouvernemental|gouvernementale)\b/i.test(
      t,
    )
  ) {
    return "institution";
  }
  return null;
}

/** @deprecated use resolveOpeningFamily */
export function isMariageRevealEvent(title: string | null | undefined): boolean {
  return resolveOpeningFamily(title) === "mariage";
}

/** @deprecated use OpeningReveal */
export function MariageReveal(props: Omit<Props, "family">) {
  return <OpeningReveal family="mariage" {...props} />;
}

// INVORA — 8 familles de formes. Chacune possède sa propre silhouette,
// architecture et hiérarchie. Toutes héritent de l'univers via themeVars().
import type { CSSProperties, ReactNode } from "react";
import type { CardComponentProps } from "@/lib/invora/types";
import {
  Barcode,
  Field,
  HolderPhoto,
  Qr,
  ZoneChip,
  accentOf,
  securityStrip,
  themeVars,
} from "../primitives";

function Frame({
  model,
  w,
  minH,
  children,
  style,
}: {
  model: CardComponentProps["model"];
  w: number;
  minH: number;
  children: ReactNode;
  style?: CSSProperties;
}) {
  return (
    <article
      className="inv inv-tilt inv-rise"
      style={{
        ...themeVars(model),
        width: w,
        minHeight: minH,
        borderRadius: "var(--inv-radius)",
        background: "var(--inv-bg)",
        position: "relative",
        overflow: "hidden",
        isolation: "isolate",
        boxShadow:
          "0 28px 70px -28px var(--inv-glow), 0 1px 0 0 color-mix(in oklab, var(--inv-text) 12%, transparent) inset",
        ...style,
      }}
    >
      <span className="inv-grain" />
      {children}
      <span className="inv-shine" />
    </article>
  );
}

function Brand({ small }: { small?: boolean }) {
  return (
    <span
      className="inv-display"
      style={{
        fontSize: small ? 11 : 13,
        fontWeight: 700,
        letterSpacing: "0.42em",
        color: "var(--inv-text)",
      }}
    >
      INVORA
    </span>
  );
}



/* ──────────────────────────── 1. PASS VERTICAL ──────────────────────────── */
export function VerticalPass({ model, mobile }: CardComponentProps) {
  const { holder, spec, universe, eventName, eventDate } = model;
  const w = mobile ? 250 : 300;
  return (
    <Frame model={model} w={w} minH={mobile ? 384 : 460}>
      {/* halo accent */}
      <div
        style={{
          position: "absolute",
          top: -90,
          right: -60,
          width: 220,
          height: 220,
          borderRadius: "50%",
          background:
            "radial-gradient(circle, color-mix(in oklab, var(--inv-accent) 60%, transparent), transparent 70%)",
          filter: "blur(8px)",
        }}
      />
      <div style={{ position: "relative", padding: mobile ? 18 : 22, display: "flex", flexDirection: "column", height: "100%" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Brand small={mobile} />
          <span className="inv-mono" style={{ fontSize: 9, color: "var(--inv-muted)", letterSpacing: "0.14em" }}>
            {spec.category === "ticket" ? "E-TICKET" : "ACCESS PASS"}
          </span>
        </div>

        <div style={{ marginTop: mobile ? 22 : 30 }}>
          <div className="inv-mono" style={{ fontSize: 9.5, letterSpacing: "0.2em", color: "var(--inv-muted)", textTransform: "uppercase" }}>
            {eventName}
          </div>
          <div
            className="inv-display"
            style={{
              fontSize: mobile ? 40 : 50,
              lineHeight: 0.92,
              fontWeight: 700,
              marginTop: 10,
              textTransform: "uppercase",
              color: "var(--inv-text)",
            }}
          >
            {spec.label}
          </div>
          <div className="inv-foil inv-display" style={{ fontSize: mobile ? 13 : 15, fontWeight: 600, marginTop: 8 }}>
            {spec.tagline}
          </div>
        </div>

        <div style={{ display: "flex", gap: 24, marginTop: mobile ? 18 : 26 }}>
          <Field label="Titulaire" value={holder?.name} />
          {spec.category === "ticket" ? (
            <Field label="Place" value={holder?.seat} align="right" />
          ) : (
            <Field label="Porte" value={holder?.gate} align="right" />
          )}
        </div>

        {/* perforation */}
        <div style={{ position: "relative", margin: `${mobile ? 16 : 22}px -${mobile ? 18 : 22}px`, height: 1 }}>
          <div style={{ borderTop: "2px dashed var(--inv-line)", margin: "0 14px" }} />
          {[-1, 1].map((s) => (
            <span
              key={s}
              style={{
                position: "absolute",
                top: -8,
                [s < 0 ? "left" : "right"]: -8,
                width: 16,
                height: 16,
                borderRadius: "50%",
                background: "var(--inv-page-bg, #07090d)",
              }}
            />
          ))}
        </div>

        <div style={{ marginTop: "auto", display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 12 }}>
          <div>
            <div className="inv-mono" style={{ fontSize: 8.5, letterSpacing: "0.16em", color: "var(--inv-muted)" }}>
              ID UNIQUE
            </div>
            <div className="inv-mono" style={{ fontSize: 11, color: "var(--inv-text)", marginTop: 3 }}>
              {holder?.uid ?? "—"}
            </div>
            <div style={{ marginTop: 10, color: "var(--inv-accent)" }}>
              <Barcode value={holder?.uid ?? spec.key} width={mobile ? 120 : 150} height={26} />
            </div>
          </div>
          <div
            style={{
              padding: 7,
              borderRadius: 12,
              background: "color-mix(in oklab, var(--inv-text) 8%, transparent)",
              border: "1px solid var(--inv-line)",
              color: "var(--inv-text)",
            }}
          >
            <Qr value={holder?.uid ?? spec.key} size={mobile ? 64 : 74} color="var(--inv-text)" />
          </div>
        </div>
      </div>
    </Frame>
  );
}

/* ──────────────────────────── 2. CARTE VERRE ──────────────────────────── */
export function GlassCard({ model, mobile }: CardComponentProps) {
  const { holder, spec, eventName } = model;
  const w = mobile ? 280 : 350;
  return (
    <Frame model={model} w={w} minH={mobile ? 178 : 212}>
      <div
        style={{
          position: "absolute",
          width: 260,
          height: 260,
          left: -40,
          top: -120,
          borderRadius: "50%",
          background: "radial-gradient(circle, var(--inv-accent), transparent 65%)",
          opacity: 0.55,
          filter: "blur(14px)",
        }}
      />
      <div
        style={{
          position: "absolute",
          width: 220,
          height: 220,
          right: -60,
          bottom: -110,
          borderRadius: "50%",
          background: "radial-gradient(circle, var(--inv-accent2), transparent 65%)",
          opacity: 0.4,
          filter: "blur(14px)",
        }}
      />
      <div
        className="inv-glass"
        style={{
          position: "absolute",
          inset: 10,
          borderRadius: 18,
          padding: mobile ? 16 : 20,
          display: "flex",
          flexDirection: "column",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Brand small={mobile} />
          <span className="inv-mono" style={{ fontSize: 9, color: "var(--inv-muted)", letterSpacing: "0.16em" }}>
            {eventName}
          </span>
        </div>
        <div style={{ marginTop: "auto", display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 14 }}>
          <div style={{ minWidth: 0 }}>
            <div className="inv-display" style={{ fontSize: mobile ? 26 : 32, fontWeight: 700, textTransform: "uppercase", color: "var(--inv-text)" }}>
              {spec.label}
            </div>
            <div className="inv-mono" style={{ fontSize: 9, letterSpacing: "0.12em", color: "var(--inv-muted)", marginTop: 4 }}>
              {spec.tagline?.toUpperCase()}
            </div>
            <div style={{ height: 14 }} />
            <Field label="Titulaire" value={holder?.name} />
            <div style={{ marginTop: 8 }}>
              <Field label="Place" value={holder?.seat} />
            </div>
          </div>
          <div
            style={{
              padding: 6,
              borderRadius: 12,
              background: "color-mix(in oklab, var(--inv-text) 10%, transparent)",
              color: "var(--inv-text)",
            }}
          >
            <Qr value={holder?.uid ?? spec.key} size={mobile ? 58 : 72} color="var(--inv-text)" />
          </div>
        </div>
      </div>
    </Frame>
  );
}

/* ──────────────────────────── 3. BADGE MÉDIA ──────────────────────────── */
export function MediaBadge({ model, mobile }: CardComponentProps) {
  const { holder, spec, eventName } = model;
  const w = mobile ? 264 : 320;
  return (
    <Frame model={model} w={w} minH={mobile ? 380 : 446}>
      <div style={{ position: "relative", height: mobile ? 188 : 226 }}>
        <HolderPhoto
          name={holder?.name}
          photo={holder?.photo}
          size={w}
          height={mobile ? 188 : 226}
          initialsPx={mobile ? 52 : 64}
          rounded="0"
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(180deg, transparent 30%, color-mix(in oklab, var(--inv-bg) 92%, transparent) 96%)",
          }}
        />
        <div style={{ position: "absolute", top: 16, left: 16, right: 16, display: "flex", justifyContent: "space-between" }}>
          <Brand small={mobile} />
          <span
            className="inv-mono"
            style={{
              fontSize: 9,
              padding: "3px 8px",
              borderRadius: 6,
              background: "color-mix(in oklab, var(--inv-accent) 88%, black 0%)",
              color: "#0b0d10",
              fontWeight: 600,
              letterSpacing: "0.1em",
            }}
          >
            {spec.clearance}
          </span>
        </div>
        <div
          className="inv-display"
          style={{
            position: "absolute",
            left: 16,
            bottom: -6,
            fontSize: mobile ? 38 : 46,
            fontWeight: 700,
            textTransform: "uppercase",
            color: "var(--inv-text)",
            lineHeight: 0.9,
            textShadow: "0 2px 18px rgba(0,0,0,0.4)",
          }}
        >
          {spec.label}
        </div>
      </div>

      <div style={{ padding: mobile ? "14px 16px 18px" : "16px 18px 20px", display: "flex", flexDirection: "column", gap: 12 }}>
        <div className="inv-mono" style={{ fontSize: 9, letterSpacing: "0.18em", color: "var(--inv-accent)" }}>
          {spec.tagline?.toUpperCase()} · {eventName.toUpperCase()}
        </div>
        <Field label="Titulaire" value={holder?.name} />
        <Field label="Média / Organisation" value={holder?.title} />
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
          {spec.zones.map((z) => (
            <ZoneChip key={z} label={z} />
          ))}
        </div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 4 }}>
          <div>
            <div className="inv-mono" style={{ fontSize: 8.5, letterSpacing: "0.16em", color: "var(--inv-muted)" }}>
              ID
            </div>
            <div className="inv-mono" style={{ fontSize: 11, color: "var(--inv-text)", marginTop: 2 }}>
              {holder?.uid ?? "—"}
            </div>
          </div>
          <div style={{ color: "var(--inv-text)" }}>
            <Qr value={holder?.uid ?? spec.key} size={mobile ? 54 : 62} color="var(--inv-text)" />
          </div>
        </div>
      </div>
    </Frame>
  );
}

/* ──────────────────────────── 4. CARTE PRESTIGE ──────────────────────────── */
export function PrestigeCard({ model, mobile }: CardComponentProps) {
  const { holder, spec, eventName, universe } = model;
  const w = mobile ? 290 : 360;
  return (
    <Frame model={model} w={w} minH={mobile ? 188 : 232} style={{ background: "var(--inv-bg)" }}>
      {/* foil frame */}
      <div
        style={{
          position: "absolute",
          inset: 12,
          borderRadius: 16,
          padding: 1.5,
          background: "var(--inv-foil)",
          WebkitMask: "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
          WebkitMaskComposite: "xor",
          maskComposite: "exclude",
          opacity: 0.9,
        }}
      />
      {/* guilloché */}
      <svg style={{ position: "absolute", inset: 0, opacity: 0.12 }} width="100%" height="100%">
        {Array.from({ length: 9 }).map((_, i) => (
          <circle key={i} cx="78%" cy="22%" r={18 + i * 16} fill="none" stroke="var(--inv-accent)" strokeWidth="0.6" />
        ))}
      </svg>
      <div style={{ position: "relative", padding: mobile ? "22px 24px" : "26px 30px", height: "100%", display: "flex", flexDirection: "column" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Brand small={mobile} />
          <span className="inv-mono" style={{ fontSize: 9, letterSpacing: "0.18em", color: "var(--inv-muted)" }}>
            {spec.category === "ticket" ? "PREMIUM TICKET" : "PRIVILEGE ACCESS"}
          </span>
        </div>
        <div style={{ marginTop: mobile ? 16 : 22 }}>
          <div className="inv-foil inv-display" style={{ fontSize: mobile ? 34 : 44, fontWeight: 700, textTransform: "uppercase", lineHeight: 1 }}>
            {spec.label}
          </div>
          <div className="inv-display" style={{ fontSize: 12, letterSpacing: "0.16em", color: "var(--inv-text)", marginTop: 6, textTransform: "uppercase" }}>
            {spec.tagline} · {eventName}
          </div>
        </div>
        <div style={{ marginTop: "auto", display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 14 }}>
          <div style={{ display: "flex", gap: 22 }}>
            <Field label="Titulaire" value={holder?.name} />
            <Field label={spec.category === "ticket" ? "Place" : "Habilitation"} value={holder?.seat ?? spec.clearance} />
          </div>
          <div
            style={{
              padding: 6,
              borderRadius: 12,
              border: "1px solid color-mix(in oklab, var(--inv-accent) 40%, transparent)",
              color: "var(--inv-accent)",
            }}
          >
            <Qr value={holder?.uid ?? spec.key} size={mobile ? 52 : 60} color="var(--inv-accent)" />
          </div>
        </div>
        <div className="inv-mono" style={{ fontSize: 8, letterSpacing: "0.14em", color: "var(--inv-muted)", marginTop: 8 }}>
          {holder?.uid ?? "—"} · {securityStrip(spec, universe)}
        </div>
      </div>
    </Frame>
  );
}

/* ──────────────────────────── 5. PASS EXÉCUTIF ──────────────────────────── */
export function ExecutivePass({ model, mobile }: CardComponentProps) {
  const { holder, spec, eventName } = model;
  const w = mobile ? 290 : 360;
  return (
    <Frame model={model} w={w} minH={mobile ? 176 : 216}>
      <span className="inv-brushed" style={{ position: "absolute", inset: 0, opacity: 0.5 }} />
      <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 7, background: "var(--inv-accent)" }} />
      <div style={{ position: "relative", padding: mobile ? "18px 20px 18px 26px" : "22px 26px 22px 32px", display: "flex", flexDirection: "column", height: "100%" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Brand small={mobile} />
          <span className="inv-mono" style={{ fontSize: 9, letterSpacing: "0.16em", color: "var(--inv-muted)" }}>
            {eventName.toUpperCase()}
          </span>
        </div>
        <div style={{ display: "flex", gap: 16, marginTop: mobile ? 14 : 18, alignItems: "center" }}>
          <HolderPhoto name={holder?.name} photo={holder?.photo} size={mobile ? 56 : 66} rounded="14px" />
          <div style={{ minWidth: 0 }}>
            <div className="inv-display" style={{ fontSize: mobile ? 24 : 30, fontWeight: 700, textTransform: "uppercase", color: "var(--inv-text)", lineHeight: 1 }}>
              {spec.label}
            </div>
            <div className="inv-mono" style={{ fontSize: 9.5, letterSpacing: "0.12em", color: "var(--inv-accent)", marginTop: 5 }}>
              {spec.tagline?.toUpperCase()}
            </div>
          </div>
        </div>
        <div style={{ marginTop: "auto", display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 12 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <Field label="Titulaire" value={holder?.name} />
            <Field label="Organisation" value={holder?.title} />
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ color: "var(--inv-text)", display: "inline-block" }}>
              <Qr value={holder?.uid ?? spec.key} size={mobile ? 52 : 60} color="var(--inv-text)" />
            </div>
            <div className="inv-mono" style={{ fontSize: 8.5, color: "var(--inv-muted)", marginTop: 5 }}>
              {holder?.uid ?? "—"}
            </div>
          </div>
        </div>
      </div>
    </Frame>
  );
}

/* ──────────────────────────── 6. CARTE OPÉRATIONNELLE ──────────────────────────── */
export function OperationalCard({ model, mobile }: CardComponentProps) {
  const { holder, spec, eventName } = model;
  const w = mobile ? 250 : 300;
  return (
    <Frame model={model} w={w} minH={mobile ? 360 : 420}>
      {/* bande diagonale hi-vis */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: mobile ? 150 : 176,
          background:
            "linear-gradient(135deg, color-mix(in oklab, var(--inv-accent) 82%, white), var(--inv-accent))",
          clipPath: "polygon(0 0, 100% 0, 100% 70%, 0 100%)",
        }}
      />
      <div style={{ position: "relative", padding: mobile ? 18 : 22, display: "flex", flexDirection: "column", height: "100%" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Brand small={mobile} />
          <span
            className="inv-mono"
            style={{ fontSize: 9, letterSpacing: "0.14em", color: "#0b0d10", background: "var(--inv-text)", padding: "3px 7px", borderRadius: 5, fontWeight: 700 }}
          >
            OPS · {spec.clearance}
          </span>
        </div>
        <div
          className="inv-display"
          style={{ fontSize: mobile ? 40 : 50, fontWeight: 700, textTransform: "uppercase", color: "#0b0d10", lineHeight: 0.9, marginTop: mobile ? 14 : 18 }}
        >
          {spec.label}
        </div>
        <div className="inv-mono" style={{ fontSize: 9.5, letterSpacing: "0.12em", color: "#0b0d10", opacity: 0.8, marginTop: 6 }}>
          {spec.tagline?.toUpperCase()} · {eventName.toUpperCase()}
        </div>

        <div style={{ marginTop: mobile ? 18 : 26, display: "flex", flexDirection: "column", gap: 10 }}>
          <Field label="Titulaire" value={holder?.name} />
          <div>
            <div className="inv-mono" style={{ fontSize: 8.5, letterSpacing: "0.16em", color: "var(--inv-muted)", marginBottom: 6 }}>
              ZONES AUTORISÉES
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {spec.zones.map((z) => (
                <ZoneChip key={z} label={z} />
              ))}
            </div>
          </div>
        </div>

        <div style={{ marginTop: "auto", display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 12 }}>
          <div className="inv-mono" style={{ fontSize: 11, color: "var(--inv-text)" }}>
            {holder?.uid ?? "—"}
          </div>
          <div
            style={{
              padding: 7,
              borderRadius: 12,
              background: "var(--inv-accent)",
              color: "#0b0d10",
            }}
          >
            <Qr value={holder?.uid ?? spec.key} size={mobile ? 62 : 72} color="#0b0d10" />
          </div>
        </div>
      </div>
    </Frame>
  );
}

/* ──────────────────────────── 7. CARTE HOLOGRAPHIQUE ──────────────────────────── */
export function HolographicCard({ model, mobile }: CardComponentProps) {
  const { holder, spec, eventName } = model;
  const w = mobile ? 280 : 350;
  return (
    <Frame model={model} w={w} minH={mobile ? 180 : 214} style={{ background: "var(--inv-bg)" }}>
      <span className="inv-holo-sheen" />
      <span
        className="inv-holo-sheen"
        style={{ animationDelay: "-3.5s", opacity: 0.7 } as CSSProperties}
      />
      <div style={{ position: "relative", padding: mobile ? 18 : 22, display: "flex", flexDirection: "column", height: "100%" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Brand small={mobile} />
          <span className="inv-foil inv-mono" style={{ fontSize: 9, letterSpacing: "0.18em", fontWeight: 700 }}>
            HOLO · {spec.tagline?.toUpperCase()}
          </span>
        </div>
        <div className="inv-display" style={{ fontSize: mobile ? 36 : 46, fontWeight: 700, textTransform: "uppercase", marginTop: mobile ? 12 : 16, color: "var(--inv-text)", lineHeight: 0.95 }}>
          {spec.label}
        </div>
        <div className="inv-mono" style={{ fontSize: 9, letterSpacing: "0.14em", color: "var(--inv-muted)", marginTop: 4 }}>
          {eventName.toUpperCase()}
        </div>
        <div style={{ marginTop: "auto", display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 14 }}>
          <div style={{ display: "flex", gap: 20 }}>
            <Field label="Titulaire" value={holder?.name} />
            <Field label="Accès" value={holder?.seat} />
          </div>
          <div
            style={{
              padding: 6,
              borderRadius: 12,
              background: "color-mix(in oklab, var(--inv-text) 12%, transparent)",
              border: "1px solid color-mix(in oklab, var(--inv-text) 22%, transparent)",
              color: "var(--inv-text)",
            }}
          >
            <Qr value={holder?.uid ?? spec.key} size={mobile ? 56 : 66} color="var(--inv-text)" />
          </div>
        </div>
      </div>
    </Frame>
  );
}

/* ──────────────────────────── 8. CARTE CONTRÔLE ACCÈS ──────────────────────────── */
export function AccessControlCard({ model, mobile }: CardComponentProps) {
  const { holder, spec, eventName, universe } = model;
  const w = mobile ? 250 : 300;
  const accent = accentOf(model);
  return (
    <Frame model={model} w={w} minH={mobile ? 360 : 420}>
      {/* scanline */}
      <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
        <div
          className="inv-scanline"
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            height: 2,
            background: `linear-gradient(90deg, transparent, ${accent}, transparent)`,
            opacity: 0.5,
          }}
        />
      </div>
      <div style={{ position: "relative", padding: mobile ? 18 : 22, display: "flex", flexDirection: "column", height: "100%" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Brand small={mobile} />
          <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
            <span className="inv-live-dot" style={{ width: 8, height: 8, borderRadius: "50%", background: accent, boxShadow: `0 0 10px ${accent}` }} />
            <span className="inv-mono" style={{ fontSize: 9, letterSpacing: "0.14em", color: "var(--inv-text)" }}>
              ACTIF
            </span>
          </span>
        </div>

        <div
          className="inv-mono"
          style={{ fontSize: 9.5, letterSpacing: "0.2em", color: "var(--inv-muted)", marginTop: mobile ? 18 : 24 }}
        >
          NIVEAU D'HABILITATION
        </div>
        <div className="inv-display" style={{ fontSize: mobile ? 56 : 70, fontWeight: 700, color: accent, lineHeight: 0.85, marginTop: 4 }}>
          {spec.clearance}
        </div>
        <div className="inv-display" style={{ fontSize: mobile ? 20 : 24, fontWeight: 700, textTransform: "uppercase", color: "var(--inv-text)", marginTop: 8 }}>
          {spec.label}
        </div>

        <div
          className="inv-mono"
          style={{
            marginTop: mobile ? 14 : 18,
            padding: 12,
            borderRadius: 12,
            border: `1px solid var(--inv-line)`,
            background: "color-mix(in oklab, var(--inv-text) 5%, transparent)",
            fontSize: 9.5,
            color: "var(--inv-muted)",
            display: "grid",
            gap: 6,
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span>OPÉRATEUR</span>
            <span style={{ color: "var(--inv-text)" }}>{holder?.name ?? "—"}</span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span>ÉVÉNEMENT</span>
            <span style={{ color: "var(--inv-text)" }}>{eventName}</span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span>PÉRIMÈTRE</span>
            <span style={{ color: "var(--inv-text)" }}>{universe.label}</span>
          </div>
        </div>

        <div style={{ marginTop: "auto", display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 12 }}>
          <div className="inv-mono" style={{ fontSize: 11, color: "var(--inv-text)" }}>
            {holder?.uid ?? "—"}
          </div>
          <div
            style={{
              padding: 7,
              borderRadius: 12,
              border: `1px solid ${accent}`,
              boxShadow: `0 0 18px -6px ${accent}`,
              color: accent,
            }}
          >
            <Qr value={holder?.uid ?? spec.key} size={mobile ? 58 : 66} color={accent} />
          </div>
        </div>
      </div>
    </Frame>
  );
}

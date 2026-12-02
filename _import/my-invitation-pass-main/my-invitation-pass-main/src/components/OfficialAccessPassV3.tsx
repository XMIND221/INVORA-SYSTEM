import { InvoraCircularQR } from "@/components/InvoraCircularQR";
import {
  accessFondSrc,
  holderInitials,
  officialAccessForPass,
} from "@/lib/access-v3/resolve";

type Props = {
  accessLabel: string;
  eventTitle: string;
  eventWhen: string;
  holderName: string;
  seatLabel?: string | null;
  serial: string;
  qrPayload: string;
};

const QR_BOX = 212;
const QR_SIZE = 178;
const QR_PAPER = "#F6F4EF";

/** Pass officiel v3 — claim invité, même langage que l’app. */
export function OfficialAccessPassV3({
  accessLabel,
  eventTitle,
  eventWhen,
  holderName,
  seatLabel,
  serial,
  qrPayload,
}: Props) {
  const type = officialAccessForPass(accessLabel);
  const t = type.tokens;
  const bg0 = t.passBg[0] ?? "#1E1B16";
  const bg1 = t.passBg[1] ?? bg0;
  const bg2 = t.passBg[2] ?? bg1;
  const stops = t.passBg
    .map((color, i) => {
      const loc = t.passBgLocations[i];
      return loc != null ? `${color} ${Math.round(loc * 100)}%` : color;
    })
    .join(", ");

  return (
    <article
      style={{
        position: "relative",
        overflow: "hidden",
        textAlign: "left",
        borderRadius: 30,
        padding: 1.5,
        background: `linear-gradient(135deg, ${t.rimHi}, ${t.rimLo}, rgba(255,255,255,0.06), ${t.rimHi})`,
        boxShadow: `0 16px 40px ${type.color}40`,
        width: "100%",
      }}
    >
      <div
        style={{
          position: "relative",
          overflow: "hidden",
          borderRadius: 28.5,
          background: `linear-gradient(180deg, ${stops})`,
        }}
      >
        <img
          src={accessFondSrc(type)}
          alt=""
          style={{
            pointerEvents: "none",
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: "center 12%",
            opacity: 0.42,
          }}
        />
        <div
          style={{
            pointerEvents: "none",
            position: "absolute",
            inset: 0,
            background: `linear-gradient(180deg, ${bg0}f2 0%, ${bg1}e6 32%, ${bg2}d6 58%, ${bg1}ee 82%, ${bg2}f8 100%)`,
          }}
        />
        <div
          style={{
            pointerEvents: "none",
            position: "absolute",
            left: 0,
            right: 0,
            top: 0,
            height: 220,
            background: `radial-gradient(85% 100% at 50% 0%, ${type.color}33 0%, transparent 70%)`,
          }}
        />
        <div
          style={{
            pointerEvents: "none",
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 0,
            height: 320,
            background: `radial-gradient(70% 80% at 50% 70%, ${type.color}2e 0%, transparent 74%)`,
          }}
        />

        <div style={{ position: "relative", zIndex: 1, padding: "12px 14px 10px", display: "flex", flexDirection: "column", gap: 8 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <img src="/brand/invora-symbole-blanc.png" alt="" width={18} height={18} style={{ objectFit: "contain" }} />
              <div>
                <p style={{ margin: 0, fontSize: 13, fontWeight: 700, letterSpacing: "0.22em", color: "#fff" }}>INVORA</p>
                <p style={{ margin: 0, fontFamily: "ui-monospace, monospace", fontSize: 10, letterSpacing: "0.16em", color: "rgba(255,255,255,0.9)" }}>
                  VERIFIED ACCESS
                </p>
              </div>
            </div>
            <span
              style={{
                padding: "3px 7px",
                borderRadius: 7,
                border: "1px solid rgba(255,255,255,0.16)",
                fontFamily: "ui-monospace, monospace",
                fontSize: 10,
                letterSpacing: "0.12em",
                color: "rgba(255,255,255,0.82)",
              }}
            >
              v3.0
            </span>
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 7,
                padding: "4px 8px",
                borderRadius: 999,
                border: `1px solid ${t.rimLo}`,
                background: t.tint,
                color: t.ink,
                fontFamily: "ui-monospace, monospace",
                fontSize: 10,
                letterSpacing: "0.12em",
                fontWeight: 700,
              }}
            >
              <span style={{ width: 5, height: 5, borderRadius: 3, background: t.ink }} />
              {type.label}
            </span>
            <span
              style={{
                padding: "4px 8px",
                borderRadius: 999,
                border: "1px solid rgba(255,255,255,0.16)",
                color: "rgba(255,255,255,0.9)",
                fontFamily: "ui-monospace, monospace",
                fontSize: 10,
                letterSpacing: "0.14em",
              }}
            >
              ZONE {type.zone}
            </span>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div
              style={{
                width: 36,
                height: 36,
                flexShrink: 0,
                borderRadius: 12,
                border: `1px solid ${t.rimLo}`,
                background: t.tint,
                boxShadow: `0 0 13px ${type.color}59`,
                display: "grid",
                placeItems: "center",
              }}
            >
              <svg width={18} height={18} viewBox="0 0 24 24" fill="none">
                <path d={type.icon} stroke={t.ink} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <div style={{ minWidth: 0 }}>
              <h2 style={{ margin: 0, fontSize: 22, fontWeight: 650, lineHeight: 1.05, letterSpacing: "-0.03em", color: "#fff" }}>
                {type.name}
              </h2>
              <p style={{ margin: "2px 0 0", fontFamily: "ui-monospace, monospace", fontSize: 10, letterSpacing: "0.16em", color: "rgba(255,255,255,0.82)" }}>
                PASS N° {type.num}
              </p>
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontFamily: "ui-monospace, monospace", fontSize: 10, letterSpacing: "0.16em", color: "rgba(255,255,255,0.8)" }}>
              <span>NIVEAU D’ACCÈS</span>
              <span style={{ color: "#fff" }}>
                LVL {type.level} · {type.tier}
              </span>
            </div>
            <div style={{ display: "flex", gap: 5 }}>
              {[1, 2, 3, 4, 5].map((k) => (
                <span
                  key={k}
                  style={{
                    flex: 1,
                    height: 4,
                    borderRadius: 3,
                    background: k <= type.level ? t.barOn : "rgba(255,255,255,0.1)",
                  }}
                />
              ))}
            </div>
          </div>

          <div
            style={{
              padding: "7px 10px",
              borderRadius: 12,
              background: "rgba(0,0,0,0.28)",
              border: "1px solid rgba(255,255,255,0.16)",
            }}
          >
            <p style={{ margin: 0, fontFamily: "ui-monospace, monospace", fontSize: 10, letterSpacing: "0.18em", color: "rgba(255,255,255,0.78)" }}>
              ÉVÉNEMENT
            </p>
            <p style={{ margin: "3px 0 0", fontSize: 15, fontWeight: 600, color: "#fff" }}>{eventTitle}</p>
            {eventWhen ? (
              <p style={{ margin: "2px 0 0", fontSize: 12, color: "rgba(255,255,255,0.85)" }}>{eventWhen}</p>
            ) : null}
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div
              style={{
                width: 30,
                height: 30,
                borderRadius: 15,
                border: `1px solid ${t.rimLo}`,
                background: t.tint,
                color: t.ink,
                display: "grid",
                placeItems: "center",
                fontSize: 11,
                fontWeight: 700,
              }}
            >
              {holderInitials(holderName)}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{ margin: 0, fontFamily: "ui-monospace, monospace", fontSize: 10, letterSpacing: "0.18em", color: "rgba(255,255,255,0.78)" }}>
                TITULAIRE
              </p>
              <p style={{ margin: "1px 0 0", fontSize: 15, fontWeight: 600, color: "#fff", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {holderName}
              </p>
              {seatLabel?.trim() ? (
                <p style={{ margin: "1px 0 0", fontSize: 12, fontWeight: 600, color: t.ink }}>{seatLabel.trim()}</p>
              ) : null}
            </div>
            <span style={{ fontFamily: "ui-monospace, monospace", fontSize: 10, letterSpacing: "0.16em", color: "rgba(255,255,255,0.82)" }}>
              NOMINATIF
            </span>
          </div>

          <div
            style={{
              height: 1,
              width: "100%",
              background: `linear-gradient(90deg, transparent, ${t.ink}, ${t.rimHi}, ${t.ink}, transparent)`,
            }}
          />

          <div
            style={{
              position: "relative",
              width: QR_BOX,
              height: QR_BOX,
              alignSelf: "center",
              display: "grid",
              placeItems: "center",
            }}
          >
            <div
              style={{
                position: "absolute",
                inset: -10,
                borderRadius: "50%",
                background: `radial-gradient(circle, ${t.ink}8c 0%, transparent 66%)`,
              }}
            />
            <svg
              className="invora-qr-orbit"
              width={QR_BOX}
              height={QR_BOX}
              viewBox={`0 0 ${QR_BOX} ${QR_BOX}`}
              style={{ position: "absolute", inset: 0 }}
            >
              <circle
                cx={QR_BOX / 2}
                cy={QR_BOX / 2}
                r={QR_BOX / 2 - 4}
                fill="none"
                stroke={t.rimHi}
                strokeOpacity={0.7}
                strokeWidth={1.5}
                strokeDasharray="5 6"
              />
            </svg>
            <div
              style={{
                width: QR_SIZE + 6,
                height: QR_SIZE + 6,
                position: "relative",
                zIndex: 1,
                borderRadius: "50%",
                overflow: "hidden",
                background: QR_PAPER,
                border: `3px solid ${t.ink}`,
                boxShadow: `0 0 17px ${t.ink}88`,
                display: "grid",
                placeItems: "center",
              }}
            >
              <InvoraCircularQR
                value={qrPayload || serial || "INVORA:PREVIEW"}
                size={QR_SIZE}
                eyes="round"
                paper={QR_PAPER}
              />
            </div>
          </div>

          <div
            style={{
              display: "flex",
              gap: 8,
              fontFamily: "ui-monospace, monospace",
                  fontSize: 11,
              color: "#fff",
              padding: "8px 10px",
              borderRadius: 16,
              background: "rgba(0,0,0,0.28)",
              border: "1px solid rgba(255,255,255,0.16)",
            }}
          >
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{ margin: 0, fontSize: 10, letterSpacing: "0.16em", color: "rgba(255,255,255,0.78)" }}>SÉRIE</p>
              <p style={{ margin: "2px 0 0", wordBreak: "break-word", lineHeight: 1.25 }}>{serial}</p>
            </div>
            <div style={{ flex: 1, textAlign: "center" }}>
              <p style={{ margin: 0, fontSize: 10, letterSpacing: "0.16em", color: "rgba(255,255,255,0.78)" }}>STATUT</p>
              <p style={{ margin: "2px 0 0", color: "#34D399" }}>ACTIF</p>
            </div>
            <div style={{ flex: 1, textAlign: "right" }}>
              <p style={{ margin: 0, fontSize: 10, letterSpacing: "0.16em", color: "rgba(255,255,255,0.78)" }}>SÉCURITÉ</p>
              <p style={{ margin: "2px 0 0" }}>CHIFFRÉ</p>
            </div>
          </div>

          <div style={{ paddingTop: 4, borderTop: "1px solid rgba(255,255,255,0.1)", textAlign: "center" }}>
            <p style={{ margin: 0, fontFamily: "ui-monospace, monospace", fontSize: 10, letterSpacing: "0.2em", color: "rgba(255,255,255,0.78)" }}>
              THE NEW ERA OF DIGITAL ACCESS
            </p>
          </div>
        </div>
      </div>
    </article>
  );
}

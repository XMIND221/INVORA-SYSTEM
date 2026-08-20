import { PASS_CONFIG, resolveAccessPassType } from "@/lib/access-pass-config";

type Props = {
  qrDataUrl: string | null;
  holderName: string;
  accessTypeLabel: string;
  eventTitle: string;
  dateLabel: string;
  location: string;
  reference?: string;
  coverUrl?: string;
};

function hexAlpha(hex: string, alpha: number): string {
  const h = hex.replace("#", "");
  const full = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
  const r = Number.parseInt(full.slice(0, 2), 16);
  const g = Number.parseInt(full.slice(2, 4), 16);
  const b = Number.parseInt(full.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

function initialsFromName(name: string): string {
  const trimmed = name.trim();
  if (!trimmed) return "?";
  return trimmed
    .split(/\s+/)
    .map((n) => n[0] ?? "")
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function AccessPassCard({
  qrDataUrl,
  holderName,
  accessTypeLabel,
  eventTitle,
  dateLabel,
  location,
  reference,
  coverUrl,
}: Props) {
  const type = resolveAccessPassType(accessTypeLabel);
  const cfg = PASS_CONFIG[type] ?? PASS_CONFIG.invite;
  const holder = holderName.trim() || "Invité";
  const accessLabel = (accessTypeLabel.trim() || cfg.label).toUpperCase();
  const gate = location.trim() || cfg.gate;
  const coverSrc = coverUrl?.trim();

  return (
    <div
      style={{
        width: "100%",
        aspectRatio: "62 / 100",
        borderRadius: 22,
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        background: `linear-gradient(180deg, ${cfg.bgColors[0]}, ${cfg.bgColors[1] ?? cfg.bgColors[0]})`,
        color: cfg.fg,
        textAlign: "left",
        boxShadow: "0 18px 40px rgba(0,0,0,0.35)",
      }}
    >
      <div
        style={{
          position: "relative",
          flex: "0 0 42%",
          overflow: "hidden",
          background: `linear-gradient(135deg, ${cfg.bgColors[0]}, ${cfg.accent})`,
        }}
      >
        {coverSrc ? (
          <img
            src={coverSrc}
            alt=""
            draggable={false}
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              objectFit: "cover",
              pointerEvents: "none",
              userSelect: "none",
            }}
          />
        ) : null}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(180deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0.12) 45%, rgba(0,0,0,0.78) 100%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 14,
            right: 14,
            top: 12,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 8,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <span
              style={{
                width: 18,
                height: 18,
                borderRadius: 4,
                background: cfg.accent,
                display: "inline-block",
              }}
            />
            <span
              style={{
                color: "#fff",
                fontSize: 10,
                fontWeight: 700,
                letterSpacing: 2.4,
              }}
            >
              INVORA
            </span>
          </div>
          <span
            style={{
              maxWidth: "55%",
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
              borderRadius: 999,
              border: "1px solid rgba(255,255,255,0.28)",
              background: "rgba(0,0,0,0.45)",
              color: "#fff",
              fontSize: 9,
              fontWeight: 600,
              letterSpacing: 1,
              textTransform: "uppercase",
              padding: "4px 9px",
            }}
          >
            {cfg.tier}
          </span>
        </div>
        <div
          style={{
            position: "absolute",
            left: 14,
            right: 14,
            bottom: 10,
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "space-between",
            gap: 8,
          }}
        >
          <div style={{ minWidth: 0 }}>
            <div
              style={{
                color: "rgba(255,255,255,0.72)",
                fontSize: 8,
                fontWeight: 600,
                letterSpacing: 1.8,
              }}
            >
              ACCESS LEVEL
            </div>
            <div
              style={{
                color: "#fff",
                fontSize: 18,
                fontWeight: 700,
                lineHeight: 1.1,
                marginTop: 2,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {accessLabel}
            </div>
          </div>
          <div
            style={{
              color: "rgba(255,255,255,0.78)",
              fontSize: 8,
              fontWeight: 500,
              letterSpacing: 1.2,
              textAlign: "right",
              maxWidth: "42%",
            }}
          >
            {cfg.tagline}
          </div>
        </div>
      </div>

      <div
        style={{
          flex: "1 1 58%",
          display: "flex",
          flexDirection: "column",
          padding: "12px 14px 10px",
          minHeight: 0,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div
            style={{
              width: 40,
              height: 40,
              borderRadius: 20,
              flexShrink: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: hexAlpha(cfg.accent, 0.28),
              border: `1.5px solid ${hexAlpha(cfg.accent, 0.4)}`,
              color: cfg.fg,
              fontWeight: 700,
              fontSize: 14,
            }}
          >
            {initialsFromName(holder)}
          </div>
          <div style={{ minWidth: 0 }}>
            <div
              style={{
                fontSize: 8,
                fontWeight: 600,
                letterSpacing: 1.6,
                opacity: 0.65,
              }}
            >
              HOLDER
            </div>
            <div
              style={{
                fontSize: 14,
                fontWeight: 700,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {holder}
            </div>
            <div
              style={{
                fontSize: 11,
                color: cfg.sub,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {accessTypeLabel.trim() || cfg.label}
            </div>
          </div>
        </div>

        <div
          style={{
            display: "flex",
            gap: 3,
            margin: "10px 0",
            opacity: 0.28,
          }}
        >
          {Array.from({ length: 22 }).map((_, i) => (
            <span
              key={i}
              style={{ flex: 1, height: 2, background: cfg.fg, borderRadius: 1 }}
            />
          ))}
        </div>

        <div style={{ display: "flex", gap: 10, alignItems: "stretch", flex: 1, minHeight: 0 }}>
          <div
            style={{
              width: "38%",
              aspectRatio: "1 / 1",
              borderRadius: 10,
              background: "#fff",
              border: `2px solid ${hexAlpha(cfg.qrRing, 0.45)}`,
              padding: 6,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {qrDataUrl ? (
              <img
                src={qrDataUrl}
                alt=""
                draggable={false}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "contain",
                  pointerEvents: "none",
                  userSelect: "none",
                }}
              />
            ) : (
              <span style={{ fontSize: 10, color: "#888" }}>QR</span>
            )}
          </div>
          <div
            style={{
              flex: 1,
              minWidth: 0,
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              padding: "2px 0",
            }}
          >
            <Field label="EVENT" value={eventTitle || "Événement"} fg={cfg.fg} sub={cfg.sub} />
            <Field label="GATE" value={gate} fg={cfg.fg} sub={cfg.sub} />
            <Field label="DATE" value={dateLabel || "—"} fg={cfg.fg} sub={cfg.sub} />
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginTop: 8,
            paddingTop: 8,
            borderTop: `1px solid ${hexAlpha(cfg.fg, 0.12)}`,
            fontSize: 8,
            fontWeight: 600,
            letterSpacing: 1,
            textTransform: "uppercase",
            color: cfg.sub,
          }}
        >
          <span>
            {cfg.serial} · {(reference || "PASS").slice(0, 18).toUpperCase()}
          </span>
          <span style={{ color: cfg.accent, fontWeight: 700 }}>VERIFIED</span>
        </div>
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  fg,
  sub,
}: {
  label: string;
  value: string;
  fg: string;
  sub: string;
}) {
  return (
    <div>
      <div style={{ color: sub, fontSize: 8, fontWeight: 600, letterSpacing: 1.5 }}>{label}</div>
      <div
        style={{
          color: fg,
          fontSize: 11,
          fontWeight: 700,
          overflow: "hidden",
          textOverflow: "ellipsis",
          whiteSpace: "nowrap",
        }}
      >
        {value}
      </div>
    </div>
  );
}

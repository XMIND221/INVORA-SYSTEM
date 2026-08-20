import { type CSSProperties, useMemo } from "react";

// ───────────────────────────────────────────────────────────────
// Deterministic pseudo QR pattern (visual only)
// ───────────────────────────────────────────────────────────────
function hash(str: string) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
function rng(seed: number) {
  let s = seed || 1;
  return () => {
    s ^= s << 13; s ^= s >>> 17; s ^= s << 5;
    return ((s >>> 0) % 1000) / 1000;
  };
}

export function QRBlock({ seed, size = 120, fg = "#0a0a0a", bg = "#fff" }: { seed: string; size?: number; fg?: string; bg?: string }) {
  const n = 25;
  const tiles = useMemo(() => {
    const r = rng(hash(seed));
    const arr: boolean[] = [];
    for (let i = 0; i < n * n; i++) arr.push(r() > 0.5);
    return arr;
  }, [seed]);
  const cell = size / n;
  const isFinder = (x: number, y: number) =>
    (x < 7 && y < 7) || (x >= n - 7 && y < 7) || (x < 7 && y >= n - 7);
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ display: "block" }}>
      <rect width={size} height={size} fill={bg} rx={size * 0.06} />
      {tiles.map((on, i) => {
        const x = i % n, y = Math.floor(i / n);
        if (isFinder(x, y)) return null;
        if (!on) return null;
        return <rect key={i} x={x * cell + cell * 0.1} y={y * cell + cell * 0.1} width={cell * 0.8} height={cell * 0.8} fill={fg} />;
      })}
      {[[0, 0], [n - 7, 0], [0, n - 7]].map(([fx, fy], i) => (
        <g key={i} transform={`translate(${fx * cell} ${fy * cell})`}>
          <rect width={cell * 7} height={cell * 7} fill={fg} rx={cell} />
          <rect x={cell} y={cell} width={cell * 5} height={cell * 5} fill={bg} rx={cell * 0.6} />
          <rect x={cell * 2} y={cell * 2} width={cell * 3} height={cell * 3} fill={fg} rx={cell * 0.3} />
        </g>
      ))}
    </svg>
  );
}

// ───────────────────────────────────────────────────────────────
// Tiers
// ───────────────────────────────────────────────────────────────
export type Tier =
  | "invite" | "famille" | "vip" | "vvip" | "participant"
  | "presse" | "photographe" | "videaste" | "staff" | "organisation"
  | "scanner" | "securite" | "benevole" | "technique" | "sponsor"
  | "partenaire" | "conferencier" | "formateur" | "jury" | "autorite";

export type AccessLevel = "STANDARD" | "PREMIUM" | "VIP" | "ELITE" | "LEGEND";

type Emblem =
  | "guest" | "family" | "crown" | "diamond" | "ticket"
  | "broadcast" | "lens" | "cinema" | "crew" | "hq"
  | "scan" | "shield" | "heart" | "gear" | "sponsor"
  | "network" | "mic" | "academic" | "gavel" | "republic";

interface TierTheme {
  label: string;
  sub: string;
  initials: string;
  gradient: string;
  accent: string;
  accentSoft: string;
  textOnAccent: string;
  qrFg: string;
  qrBg: string;
  motif:
    | "guilloche" | "grid" | "chevron" | "topo" | "circuit" | "filmstrip"
    | "rays" | "honeycomb" | "wave" | "republican" | "lens" | "bars";
  privilege: string;       // permission badge text
  zone: string;            // zone access text
  emblem: Emblem;
  level: AccessLevel;
  signature: "VERIFIED" | "OFFICIAL" | "DIGITAL";
  foil?: "gold" | "platinum" | "holo" | "copper" | "iridescent" | "tricolore" | "none";
}

const TIERS: Record<Tier, TierTheme> = {
  invite: {
    label: "INVITÉ", sub: "Guest Access", initials: "IN",
    gradient: "linear-gradient(160deg,#1d1f27 0%,#2a2d38 60%,#1a1c24 100%)",
    accent: "#e8d6a8", accentSoft: "rgba(232,214,168,.15)", textOnAccent: "#1a1c24",
    qrFg: "#0a0a0a", qrBg: "#fff", motif: "guilloche",
    privilege: "ACCÈS STANDARD", zone: "ZONE GÉNÉRALE",
    emblem: "guest", level: "STANDARD", signature: "VERIFIED", foil: "none",
  },
  famille: {
    label: "FAMILLE", sub: "Family Circle", initials: "FA",
    gradient: "linear-gradient(160deg,#3a2418 0%,#5a3622 50%,#2c1810 100%)",
    accent: "#f4c98a", accentSoft: "rgba(244,201,138,.18)", textOnAccent: "#2c1810",
    qrFg: "#2c1810", qrBg: "#fff8ec", motif: "wave",
    privilege: "CERCLE PRIVÉ", zone: "ZONE FAMILLE",
    emblem: "family", level: "PREMIUM", signature: "VERIFIED", foil: "gold",
  },
  vip: {
    label: "VIP", sub: "Very Important", initials: "VI",
    gradient: "linear-gradient(160deg,#0a0a0a 0%,#1a1206 50%,#000 100%)",
    accent: "#d4af37", accentSoft: "rgba(212,175,55,.22)", textOnAccent: "#0a0a0a",
    qrFg: "#0a0a0a", qrBg: "#f8eecf", motif: "guilloche",
    privilege: "ACCÈS VIP", zone: "BACKSTAGE · LOUNGE",
    emblem: "crown", level: "VIP", signature: "VERIFIED", foil: "gold",
  },
  vvip: {
    label: "VVIP", sub: "Black Diamond", initials: "VV",
    gradient: "linear-gradient(160deg,#000 0%,#0e0e14 50%,#000 100%)",
    accent: "#e8e8ee", accentSoft: "rgba(232,232,238,.18)", textOnAccent: "#000",
    qrFg: "#000", qrBg: "#f4f4f6", motif: "rays",
    privilege: "ACCÈS TOTAL", zone: "ULTRA · PRESTIGE",
    emblem: "diamond", level: "LEGEND", signature: "OFFICIAL", foil: "platinum",
  },
  participant: {
    label: "PARTICIPANT", sub: "Attendee Pass", initials: "PA",
    gradient: "linear-gradient(160deg,#0b1726 0%,#13314f 60%,#0a1320 100%)",
    accent: "#6ee7ff", accentSoft: "rgba(110,231,255,.16)", textOnAccent: "#04121f",
    qrFg: "#04121f", qrBg: "#e6f7ff", motif: "grid",
    privilege: "PARTICIPANT INSCRIT", zone: "ZONE PUBLIQUE",
    emblem: "ticket", level: "STANDARD", signature: "VERIFIED",
  },
  presse: {
    label: "PRESSE", sub: "Press / Media", initials: "PR",
    gradient: "linear-gradient(160deg,#0a0a0a 0%,#1a0606 60%,#000 100%)",
    accent: "#ef4444", accentSoft: "rgba(239,68,68,.18)", textOnAccent: "#fff",
    qrFg: "#0a0a0a", qrBg: "#fff", motif: "bars",
    privilege: "PRESSE ACCRÉDITÉE", zone: "ZONE PRESSE",
    emblem: "broadcast", level: "PREMIUM", signature: "OFFICIAL",
  },
  photographe: {
    label: "PHOTOGRAPHE", sub: "Photo · Image", initials: "PH",
    gradient: "linear-gradient(160deg,#101012 0%,#222226 60%,#0a0a0c 100%)",
    accent: "#c5c5cc", accentSoft: "rgba(197,197,204,.16)", textOnAccent: "#0a0a0c",
    qrFg: "#0a0a0c", qrBg: "#ececef", motif: "lens",
    privilege: "PHOTO ACCRÉDITÉ", zone: "PIT · FOSSE PHOTO",
    emblem: "lens", level: "PREMIUM", signature: "OFFICIAL",
  },
  videaste: {
    label: "VIDÉASTE", sub: "Video · Cinema", initials: "VD",
    gradient: "linear-gradient(160deg,#0a0a0a 0%,#1a0a14 60%,#000 100%)",
    accent: "#ff3b5c", accentSoft: "rgba(255,59,92,.18)", textOnAccent: "#0a0a0a",
    qrFg: "#0a0a0a", qrBg: "#fff", motif: "filmstrip",
    privilege: "CAPTATION VIDÉO", zone: "ZONE TOURNAGE",
    emblem: "cinema", level: "PREMIUM", signature: "OFFICIAL",
  },
  staff: {
    label: "STAFF", sub: "Operational", initials: "ST",
    gradient: "linear-gradient(160deg,#16202b 0%,#22303f 60%,#10181f 100%)",
    accent: "#ff8a2a", accentSoft: "rgba(255,138,42,.18)", textOnAccent: "#10181f",
    qrFg: "#10181f", qrBg: "#fff", motif: "chevron",
    privilege: "STAFF OPÉRATIONS", zone: "ZONE STAFF",
    emblem: "crew", level: "STANDARD", signature: "DIGITAL",
  },
  organisation: {
    label: "ORGANISATION", sub: "Core Team", initials: "OR",
    gradient: "linear-gradient(160deg,#04121a 0%,#0a2a26 60%,#04121a 100%)",
    accent: "#34d399", accentSoft: "rgba(52,211,153,.18)", textOnAccent: "#04121a",
    qrFg: "#04121a", qrBg: "#e8fff5", motif: "topo",
    privilege: "ORGANISATION HQ", zone: "ZONE ORGANISATION",
    emblem: "hq", level: "ELITE", signature: "OFFICIAL",
  },
  scanner: {
    label: "SCANNER", sub: "Access Control", initials: "SC",
    gradient: "linear-gradient(160deg,#000 0%,#06150f 60%,#000 100%)",
    accent: "#39ff88", accentSoft: "rgba(57,255,136,.16)", textOnAccent: "#000",
    qrFg: "#000", qrBg: "#e7ffee", motif: "circuit",
    privilege: "CONTRÔLE D'ACCÈS", zone: "GATE · SCAN",
    emblem: "scan", level: "PREMIUM", signature: "DIGITAL",
  },
  securite: {
    label: "SÉCURITÉ", sub: "Security", initials: "SE",
    gradient: "linear-gradient(160deg,#0a0a0a 0%,#190606 60%,#000 100%)",
    accent: "#ff2d2d", accentSoft: "rgba(255,45,45,.18)", textOnAccent: "#fff",
    qrFg: "#0a0a0a", qrBg: "#fff", motif: "chevron",
    privilege: "SÉCURITÉ TACTIQUE", zone: "ZONE SÉCURITÉ",
    emblem: "shield", level: "ELITE", signature: "OFFICIAL",
  },
  benevole: {
    label: "BÉNÉVOLE", sub: "Volunteer", initials: "BE",
    gradient: "linear-gradient(160deg,#0e1f24 0%,#143840 60%,#0a181d 100%)",
    accent: "#7ad7ff", accentSoft: "rgba(122,215,255,.18)", textOnAccent: "#0a181d",
    qrFg: "#0a181d", qrBg: "#eef9ff", motif: "wave",
    privilege: "ÉQUIPE BÉNÉVOLE", zone: "ZONE ACCUEIL",
    emblem: "heart", level: "STANDARD", signature: "DIGITAL",
  },
  technique: {
    label: "TECHNIQUE", sub: "Engineering", initials: "TE",
    gradient: "linear-gradient(160deg,#06101a 0%,#0a1f33 60%,#040a13 100%)",
    accent: "#5b8cff", accentSoft: "rgba(91,140,255,.18)", textOnAccent: "#040a13",
    qrFg: "#040a13", qrBg: "#eaf0ff", motif: "circuit",
    privilege: "RÉGIE TECHNIQUE", zone: "ZONE TECHNIQUE",
    emblem: "gear", level: "PREMIUM", signature: "DIGITAL",
  },
  sponsor: {
    label: "SPONSOR", sub: "Partner Brand", initials: "SP",
    gradient: "linear-gradient(160deg,#10131c 0%,#1f1812 60%,#0a0c12 100%)",
    accent: "#d98a4a", accentSoft: "rgba(217,138,74,.18)", textOnAccent: "#0a0c12",
    qrFg: "#0a0c12", qrBg: "#fff5e8", motif: "guilloche",
    privilege: "SPONSOR OFFICIEL", zone: "LOUNGE PARTENAIRES",
    emblem: "sponsor", level: "ELITE", signature: "OFFICIAL", foil: "copper",
  },
  partenaire: {
    label: "PARTENAIRE", sub: "Network", initials: "PT",
    gradient: "linear-gradient(160deg,#0a0a14 0%,#1a1230 60%,#070712 100%)",
    accent: "#b388ff", accentSoft: "rgba(179,136,255,.2)", textOnAccent: "#070712",
    qrFg: "#070712", qrBg: "#f3eeff", motif: "honeycomb",
    privilege: "PARTENAIRE STRATÉGIQUE", zone: "ZONE PARTENAIRES",
    emblem: "network", level: "ELITE", signature: "OFFICIAL", foil: "iridescent",
  },
  conferencier: {
    label: "CONFÉRENCIER", sub: "Speaker", initials: "CF",
    gradient: "linear-gradient(160deg,#0b0d24 0%,#181a44 60%,#08091a 100%)",
    accent: "#f6c463", accentSoft: "rgba(246,196,99,.18)", textOnAccent: "#08091a",
    qrFg: "#08091a", qrBg: "#fff6dd", motif: "rays",
    privilege: "KEYNOTE SPEAKER", zone: "BACKSTAGE · SCÈNE",
    emblem: "mic", level: "ELITE", signature: "OFFICIAL", foil: "gold",
  },
  formateur: {
    label: "FORMATEUR", sub: "Educator", initials: "FO",
    gradient: "linear-gradient(160deg,#0a1d16 0%,#143024 60%,#07140f 100%)",
    accent: "#e8e0c8", accentSoft: "rgba(232,224,200,.16)", textOnAccent: "#07140f",
    qrFg: "#07140f", qrBg: "#f4f0e3", motif: "topo",
    privilege: "MASTERCLASS LEAD", zone: "SALLE FORMATION",
    emblem: "academic", level: "PREMIUM", signature: "OFFICIAL",
  },
  jury: {
    label: "JURY", sub: "Adjudication", initials: "JU",
    gradient: "linear-gradient(160deg,#1a0a10 0%,#3a121f 60%,#10060a 100%)",
    accent: "#f0e3c2", accentSoft: "rgba(240,227,194,.16)", textOnAccent: "#10060a",
    qrFg: "#10060a", qrBg: "#f6efde", motif: "guilloche",
    privilege: "JURY OFFICIEL", zone: "SALON DU JURY",
    emblem: "gavel", level: "ELITE", signature: "OFFICIAL", foil: "gold",
  },
  autorite: {
    label: "AUTORITÉ", sub: "Institutional", initials: "AU",
    gradient: "linear-gradient(160deg,#0b0906 0%,#1a1408 55%,#050301 100%)",
    accent: "#d4b25a", accentSoft: "rgba(212,178,90,.2)", textOnAccent: "#0b0906",
    qrFg: "#0b0906", qrBg: "#f5e9c4", motif: "guilloche",
    privilege: "OFFICIEL · INSTITUTIONNEL", zone: "ACCÈS TOTAL",
    emblem: "republic", level: "LEGEND", signature: "OFFICIAL", foil: "gold",
  },
};

// ───────────────────────────────────────────────────────────────
// Background motifs
// ───────────────────────────────────────────────────────────────
function Motif({ kind, accent }: { kind: TierTheme["motif"]; accent: string }) {
  const common = { width: "100%", height: "100%", style: { position: "absolute", inset: 0 } as CSSProperties };
  switch (kind) {
    case "guilloche":
      return (
        <svg {...common} viewBox="0 0 400 600" preserveAspectRatio="none" opacity={0.18}>
          {Array.from({ length: 24 }).map((_, i) => (
            <ellipse key={i} cx="200" cy="300" rx={40 + i * 10} ry={80 + i * 14} fill="none" stroke={accent} strokeWidth="0.4" transform={`rotate(${i * 7.5} 200 300)`} />
          ))}
        </svg>
      );
    case "grid":
      return (
        <svg {...common} viewBox="0 0 400 600" opacity={0.16}>
          <defs>
            <pattern id="g" width="20" height="20" patternUnits="userSpaceOnUse">
              <path d="M20 0H0V20" fill="none" stroke={accent} strokeWidth="0.5" />
            </pattern>
          </defs>
          <rect width="400" height="600" fill="url(#g)" />
        </svg>
      );
    case "chevron":
      return (
        <svg {...common} viewBox="0 0 400 600" opacity={0.15}>
          {Array.from({ length: 30 }).map((_, i) => (
            <path key={i} d={`M-20 ${i * 30} L200 ${i * 30 + 60} L420 ${i * 30}`} stroke={accent} strokeWidth="1" fill="none" />
          ))}
        </svg>
      );
    case "topo":
      return (
        <svg {...common} viewBox="0 0 400 600" opacity={0.18}>
          {Array.from({ length: 14 }).map((_, i) => (
            <path key={i} d={`M0 ${100 + i * 35} Q100 ${60 + i * 35} 200 ${100 + i * 35} T400 ${100 + i * 35}`} stroke={accent} strokeWidth="0.6" fill="none" />
          ))}
        </svg>
      );
    case "circuit":
      return (
        <svg {...common} viewBox="0 0 400 600" opacity={0.22}>
          <defs>
            <pattern id="c" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M0 20H20V0M20 40V20H40" fill="none" stroke={accent} strokeWidth="0.6" />
              <circle cx="20" cy="20" r="1.6" fill={accent} />
            </pattern>
          </defs>
          <rect width="400" height="600" fill="url(#c)" />
        </svg>
      );
    case "filmstrip":
      return (
        <svg {...common} viewBox="0 0 400 600" opacity={0.5}>
          <rect x="0" y="0" width="22" height="600" fill="#0a0a0a" />
          <rect x="378" y="0" width="22" height="600" fill="#0a0a0a" />
          {Array.from({ length: 18 }).map((_, i) => (
            <g key={i}>
              <rect x="4" y={10 + i * 34} width="14" height="22" rx="2" fill="#fff" opacity="0.85" />
              <rect x="382" y={10 + i * 34} width="14" height="22" rx="2" fill="#fff" opacity="0.85" />
            </g>
          ))}
        </svg>
      );
    case "rays":
      return (
        <svg {...common} viewBox="0 0 400 600" opacity={0.18}>
          {Array.from({ length: 60 }).map((_, i) => (
            <line key={i} x1="200" y1="-200" x2="200" y2="800" stroke={accent} strokeWidth="0.5" transform={`rotate(${i * 6} 200 300)`} />
          ))}
        </svg>
      );
    case "honeycomb":
      return (
        <svg {...common} viewBox="0 0 400 600" opacity={0.16}>
          <defs>
            <pattern id="h" width="28" height="32" patternUnits="userSpaceOnUse">
              <polygon points="14,2 26,9 26,23 14,30 2,23 2,9" fill="none" stroke={accent} strokeWidth="0.6" />
            </pattern>
          </defs>
          <rect width="400" height="600" fill="url(#h)" />
        </svg>
      );
    case "wave":
      return (
        <svg {...common} viewBox="0 0 400 600" opacity={0.2}>
          {Array.from({ length: 10 }).map((_, i) => (
            <path key={i} d={`M0 ${150 + i * 40} Q100 ${110 + i * 40} 200 ${150 + i * 40} T400 ${150 + i * 40}`} stroke={accent} strokeWidth="1" fill="none" />
          ))}
        </svg>
      );
    case "republican":
      return (
        <svg {...common} viewBox="0 0 400 600" opacity={0.22}>
          <g transform="translate(200 300)">
            {Array.from({ length: 36 }).map((_, i) => (
              <line key={i} x1="0" y1="-260" x2="0" y2="260" stroke={accent} strokeWidth="0.4" transform={`rotate(${i * 10})`} />
            ))}
            <circle r="80" fill="none" stroke={accent} strokeWidth="0.8" />
            <circle r="140" fill="none" stroke={accent} strokeWidth="0.6" />
            <circle r="200" fill="none" stroke={accent} strokeWidth="0.4" />
          </g>
        </svg>
      );
    case "lens":
      return (
        <svg {...common} viewBox="0 0 400 600" opacity={0.18}>
          {[40, 80, 120, 160, 200, 240].map((r, i) => (
            <circle key={i} cx="200" cy="300" r={r} fill="none" stroke={accent} strokeWidth="0.6" />
          ))}
          <g stroke={accent} strokeWidth="0.5">
            <line x1="0" y1="300" x2="400" y2="300" />
            <line x1="200" y1="0" x2="200" y2="600" />
          </g>
        </svg>
      );
    case "bars":
      return (
        <svg {...common} viewBox="0 0 400 600" opacity={0.18}>
          {Array.from({ length: 40 }).map((_, i) => (
            <rect key={i} x={i * 10} y="0" width="3" height="600" fill={accent} />
          ))}
        </svg>
      );
  }
}

// ───────────────────────────────────────────────────────────────
// Per-tier emblems (mini SVG identity)
// ───────────────────────────────────────────────────────────────
function EmblemIcon({ kind, color, size = 22 }: { kind: Emblem; color: string; size?: number }) {
  const s = size;
  const stroke = { stroke: color, strokeWidth: 1.4, fill: "none", strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  switch (kind) {
    case "guest":
      return (
        <svg width={s} height={s} viewBox="0 0 24 24"><circle cx="12" cy="8" r="3.2" {...stroke} /><path d="M5 20c1.3-3.6 4-5.4 7-5.4S17.7 16.4 19 20" {...stroke} /></svg>
      );
    case "family":
      return (
        <svg width={s} height={s} viewBox="0 0 24 24"><circle cx="8" cy="9" r="2.4" {...stroke} /><circle cx="16" cy="9" r="2.4" {...stroke} /><path d="M3 20c1-2.6 3-4 5-4s4 1.4 5 4M11 20c1-2.6 3-4 5-4s4 1.4 5 4" {...stroke} /></svg>
      );
    case "crown":
      return (
        <svg width={s} height={s} viewBox="0 0 24 24"><path d="M3 17l2-9 4 5 3-8 3 8 4-5 2 9z" {...stroke} /><path d="M4 20h16" {...stroke} /></svg>
      );
    case "diamond":
      return (
        <svg width={s} height={s} viewBox="0 0 24 24"><path d="M6 4h12l4 6-10 11L2 10z" {...stroke} /><path d="M2 10h20M9 4l3 6 3-6M12 10l-2 11M12 10l2 11" {...stroke} /></svg>
      );
    case "ticket":
      return (
        <svg width={s} height={s} viewBox="0 0 24 24"><path d="M3 8a2 2 0 012-2h14a2 2 0 012 2v2a2 2 0 100 4v2a2 2 0 01-2 2H5a2 2 0 01-2-2v-2a2 2 0 100-4z" {...stroke} /><path d="M14 6v12" {...stroke} strokeDasharray="2 2" /></svg>
      );
    case "broadcast":
      return (
        <svg width={s} height={s} viewBox="0 0 24 24"><circle cx="12" cy="12" r="2" fill={color} /><path d="M7 12a5 5 0 0110 0M4 12a8 8 0 0116 0M12 14v7" {...stroke} /></svg>
      );
    case "lens":
      return (
        <svg width={s} height={s} viewBox="0 0 24 24"><rect x="3" y="7" width="18" height="13" rx="2" {...stroke} /><path d="M8 7l1.5-3h5L16 7" {...stroke} /><circle cx="12" cy="13" r="3.5" {...stroke} /><circle cx="12" cy="13" r="1" fill={color} /></svg>
      );
    case "cinema":
      return (
        <svg width={s} height={s} viewBox="0 0 24 24"><rect x="3" y="6" width="14" height="12" rx="2" {...stroke} /><path d="M17 10l4-2v8l-4-2z" {...stroke} /></svg>
      );
    case "crew":
      return (
        <svg width={s} height={s} viewBox="0 0 24 24"><circle cx="12" cy="7" r="3" {...stroke} /><path d="M4 20c1.5-3.5 4-5 8-5s6.5 1.5 8 5" {...stroke} /><path d="M9 13l3 3 3-3" {...stroke} /></svg>
      );
    case "hq":
      return (
        <svg width={s} height={s} viewBox="0 0 24 24"><path d="M4 20V9l8-5 8 5v11z" {...stroke} /><path d="M10 20v-5h4v5M9 12h2M13 12h2" {...stroke} /></svg>
      );
    case "scan":
      return (
        <svg width={s} height={s} viewBox="0 0 24 24"><path d="M4 8V5h3M20 8V5h-3M4 16v3h3M20 16v3h-3" {...stroke} /><rect x="8" y="9" width="8" height="6" {...stroke} /><path d="M10 9v6M14 9v6" {...stroke} /></svg>
      );
    case "shield":
      return (
        <svg width={s} height={s} viewBox="0 0 24 24"><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" {...stroke} /><path d="M9 12l2 2 4-4" {...stroke} /></svg>
      );
    case "heart":
      return (
        <svg width={s} height={s} viewBox="0 0 24 24"><path d="M12 20s-7-4.4-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.6-7 10-7 10z" {...stroke} /></svg>
      );
    case "gear":
      return (
        <svg width={s} height={s} viewBox="0 0 24 24"><circle cx="12" cy="12" r="3" {...stroke} /><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2" {...stroke} /></svg>
      );
    case "sponsor":
      return (
        <svg width={s} height={s} viewBox="0 0 24 24"><path d="M12 3l2.5 5 5.5.8-4 3.9.9 5.5L12 15.6 7.1 18.2 8 12.7 4 8.8 9.5 8z" {...stroke} /></svg>
      );
    case "network":
      return (
        <svg width={s} height={s} viewBox="0 0 24 24"><circle cx="6" cy="6" r="2.2" {...stroke} /><circle cx="18" cy="6" r="2.2" {...stroke} /><circle cx="12" cy="18" r="2.2" {...stroke} /><circle cx="12" cy="12" r="2.2" {...stroke} /><path d="M6 6l6 6M18 6l-6 6M12 14v2" {...stroke} /></svg>
      );
    case "mic":
      return (
        <svg width={s} height={s} viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3" {...stroke} /><path d="M6 12a6 6 0 0012 0M12 18v3" {...stroke} /></svg>
      );
    case "academic":
      return (
        <svg width={s} height={s} viewBox="0 0 24 24"><path d="M2 9l10-4 10 4-10 4z" {...stroke} /><path d="M6 11v5c2 1.5 4 2 6 2s4-.5 6-2v-5" {...stroke} /><path d="M22 9v5" {...stroke} /></svg>
      );
    case "gavel":
      return (
        <svg width={s} height={s} viewBox="0 0 24 24"><path d="M14 4l6 6-3 3-6-6z" {...stroke} /><path d="M11 7l3-3M17 13l3-3M5 21l8-8M3 21h8" {...stroke} /></svg>
      );
    case "republic":
      return (
        <svg width={s} height={s} viewBox="0 0 24 24"><path d="M4 20h16M5 20V10l7-5 7 5v10M9 20v-6h6v6" {...stroke} /><path d="M3 10h18" {...stroke} /></svg>
      );
  }
}

// ───────────────────────────────────────────────────────────────
// Level pips (STANDARD → LEGEND)
// ───────────────────────────────────────────────────────────────
const LEVEL_ORDER: AccessLevel[] = ["STANDARD", "PREMIUM", "VIP", "ELITE", "LEGEND"];
function LevelMeter({ level, color }: { level: AccessLevel; color: string }) {
  const idx = LEVEL_ORDER.indexOf(level);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
      <span style={{
        fontFamily: "var(--font-mono)", fontSize: 9, letterSpacing: "0.22em",
        color: "rgba(255,255,255,.55)",
      }}>LVL</span>
      <div style={{ display: "flex", gap: 3 }}>
        {LEVEL_ORDER.map((_, i) => (
          <span key={i} style={{
            width: i <= idx ? 14 : 8, height: 4, borderRadius: 2,
            background: i <= idx ? color : "rgba(255,255,255,.14)",
            transition: "all .3s ease",
          }} />
        ))}
      </div>
      <span style={{
        fontFamily: "var(--font-mono)", fontSize: 9, letterSpacing: "0.22em",
        color, fontWeight: 700,
      }}>{level}</span>
    </div>
  );
}

// ───────────────────────────────────────────────────────────────
// Holder avatar (photo or initials)
// ───────────────────────────────────────────────────────────────
function HolderAvatar({ photo, initials, accent, textOnAccent }: {
  photo?: string; initials: string; accent: string; textOnAccent: string;
}) {
  return (
    <div style={{
      width: 56, height: 56, borderRadius: 999, overflow: "hidden", flexShrink: 0,
      background: photo ? "#000" : `linear-gradient(135deg, ${accent}, ${accent}aa)`,
      color: textOnAccent,
      display: "grid", placeItems: "center",
      fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 20,
      border: `2px solid ${accent}`,
    }}>
      {photo
        ? <img src={photo} alt={initials} style={{ width: "100%", height: "100%", objectFit: "cover", maxWidth: "none" }} />
        : initials}
    </div>
  );
}

// ───────────────────────────────────────────────────────────────
// Premium QR module: flat, export-safe frame with a clear scan area
// ───────────────────────────────────────────────────────────────
function PremiumQR({ serial, accent, qrFg, qrBg, qrDataUrl }: {
  serial: string; accent: string; qrFg: string; qrBg: string; qrDataUrl?: string | null;
}) {
  const size = 126;
  return (
    <div style={{
      position: "relative", width: 166, height: 166, flexShrink: 0,
      display: "grid", placeItems: "center",
    }}>
      {/* Solid frame: no blur / halo — export matches preview. */}
      <div style={{
        padding: 7, borderRadius: 16,
        background: accent,
        border: `2px solid ${accent}`,
      }}>
        <div style={{
          background: qrBg, borderRadius: 10, padding: 7,
        }}>
          {qrDataUrl ? (
            <img
              src={qrDataUrl}
              alt=""
              draggable={false}
              width={size}
              height={size}
              style={{ display: "block", width: size, height: size, maxWidth: "none", pointerEvents: "none", userSelect: "none" }}
            />
          ) : (
            <QRBlock seed={serial} size={size} fg={qrFg} bg={qrBg} />
          )}
        </div>
      </div>
      {[
        { top: 2, left: 2, b: "tl" }, { top: 2, right: 2, b: "tr" },
        { bottom: 2, left: 2, b: "bl" }, { bottom: 2, right: 2, b: "br" },
      ].map((c, i) => (
        <span key={i} style={{
          position: "absolute", width: 13, height: 13,
          ...("top" in c ? { top: c.top } : { bottom: c.bottom }),
          ...("left" in c ? { left: c.left } : { right: c.right }),
          borderTop: c.b.startsWith("t") ? `2px solid ${accent}` : "none",
          borderBottom: c.b.startsWith("b") ? `2px solid ${accent}` : "none",
          borderLeft: c.b.endsWith("l") ? `2px solid ${accent}` : "none",
          borderRight: c.b.endsWith("r") ? `2px solid ${accent}` : "none",
          borderRadius: 2,
        }} />
      ))}
    </div>
  );
}

// ───────────────────────────────────────────────────────────────
// Main card
// ───────────────────────────────────────────────────────────────
interface CardProps {
  tier: Tier;
  name: string;
  role?: string;
  serial: string;
  eventName?: string;
  eventDate?: string;
  photo?: string;
  /** Mother Card / couverture événement — bandeau haut de la carte */
  coverUrl?: string;
  qrDataUrl?: string | null;
}

export function AccessCard({
  tier, name, role, serial,
  eventName = "INVORA EVENT",
  eventDate,
  photo,
  coverUrl: _coverUrl,
  qrDataUrl,
}: CardProps) {
  void _coverUrl;
  const t = TIERS[tier];
  const initials = useMemo(() => {
    const parts = name.trim().split(/\s+/).slice(0, 2);
    return parts.map(p => p[0]).join("").toUpperCase() || t.initials;
  }, [name, t.initials]);

  const foilBg =
    t.foil === "gold" ? "linear-gradient(135deg,#f6d77a,#b9892f,#f6d77a)" :
    t.foil === "platinum" ? "linear-gradient(135deg,#f5f5f7,#a8a8b0,#f5f5f7)" :
    t.foil === "copper" ? "linear-gradient(135deg,#e8a16a,#7b4424,#e8a16a)" :
    t.foil === "iridescent" ? "linear-gradient(135deg,#ffd27a,#ff8aa8,#8ab4ff,#7af0c8,#ffd27a)" :
    t.foil === "tricolore" ? "linear-gradient(90deg,#0055A4 0 33%,#fff 33% 66%,#EF4135 66%)" :
    "linear-gradient(135deg,rgba(255,255,255,.22),rgba(255,255,255,.04))";

  const signatureLabel =
    t.signature === "VERIFIED" ? "INVORA VERIFIED ACCESS" :
    t.signature === "OFFICIAL" ? "INVORA OFFICIAL ACCESS" :
                                  "INVORA DIGITAL IDENTITY";

  return (
    <article
      className="card-shell card-grain"
      style={{
        width: 340, height: 580,
        background: t.gradient,
        fontFamily: "var(--font-sans)",
        color: "#fff",
        textAlign: "left",
      }}
    >
      <Motif kind={t.motif} accent={t.accent} />

      {/* Top foil band + animated sheen */}
      <div style={{
        position: "absolute", top: 0, left: 0, right: 0, height: 6,
        background: foilBg, opacity: 0.92, zIndex: 3,
      }} />
      <div style={{
        position: "absolute", top: 0, left: 0, right: 0, height: 6,
        overflow: "hidden", zIndex: 4, pointerEvents: "none",
      }}>
        <div className="inv-sheen" style={{
          position: "absolute", top: 0, bottom: 0, left: 0, width: "30%",
          background: "linear-gradient(90deg, transparent, rgba(255,255,255,.45), transparent)",
        }} />
      </div>

      {/* Accès : pas de photo — couverture réservée à la Mother Card */}

      {/* Header: INVORA + privilege badge — aligné OfficialAccessPass (création) */}
      <header style={{ position: "relative", zIndex: 4, padding: "14px 20px 4px", display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <img
            src="/brand/invora-logo-lockup.png"
            alt="INVORA"
            style={{
              height: 40,
              width: "auto",
              maxWidth: 100,
              objectFit: "contain",
              filter: "drop-shadow(0 0 8px rgba(255,240,184,0.4))",
            }}
          />
        </div>
        <div style={{
          display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 4, maxWidth: "48%",
        }}>
          <div style={{
            padding: "4px 8px", borderRadius: 6,
            background: t.accentSoft,
            border: `1px solid ${t.accent}55`,
            fontSize: 7.5, letterSpacing: "0.16em", color: t.accent,
            fontFamily: "var(--font-mono)", fontWeight: 600,
            whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", maxWidth: "100%",
          }}>
            {t.privilege}
          </div>
          <div style={{
            fontSize: 7, letterSpacing: "0.18em", color: "rgba(255,255,255,.55)",
            fontFamily: "var(--font-mono)",
          }}>
            {t.zone}
          </div>
        </div>
      </header>

      {/* Tier hero with emblem — même libellé que l’aperçu création */}
      <div style={{ position: "relative", zIndex: 4, padding: "18px 20px 8px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{
            width: 34, height: 34, borderRadius: 10,
            background: `linear-gradient(135deg, ${t.accent}30, ${t.accent}05)`,
            border: `1px solid ${t.accent}40`,
            display: "grid", placeItems: "center", flexShrink: 0,
          }}>
            <EmblemIcon kind={t.emblem} color={t.accent} size={18} />
          </div>
          <h2 style={{
            margin: 0,
            fontFamily: "var(--font-display)",
            fontWeight: 700,
            fontSize: (role || t.label).length > 10 ? 20 : 26,
            letterSpacing: "-0.01em",
            color: t.accent,
            lineHeight: 1.1,
            overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
          }}>
            {(role?.trim() || t.label).toUpperCase()}
          </h2>
        </div>
        <div style={{ marginTop: 8 }}>
          <LevelMeter level={t.level} color={t.accent} />
        </div>
      </div>

      {/* Event name strip */}
      <div style={{
        position: "relative", zIndex: 4, margin: "10px 20px 0",
        padding: "10px 12px", borderRadius: 10,
        background: "rgba(0,0,0,.28)",
        border: `1px solid ${t.accent}22`,
      }}>
        <div style={{ fontSize: 8, letterSpacing: "0.28em", color: "rgba(255,255,255,.5)", fontFamily: "var(--font-mono)" }}>
          ÉVÉNEMENT
        </div>
        <div style={{
          fontFamily: "var(--font-display)", fontWeight: 600, fontSize: 14,
          color: "#fff", marginTop: 2,
          whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
        }}>
          {eventName}
        </div>
        {eventDate && (
          <div style={{ fontSize: 9, color: "rgba(255,255,255,.55)", marginTop: 1, fontFamily: "var(--font-mono)", letterSpacing: "0.15em" }}>
            {eventDate}
          </div>
        )}
      </div>

      {/* Holder identity */}
      <div style={{ position: "relative", zIndex: 4, padding: "14px 20px 0", display: "flex", gap: 12, alignItems: "center" }}>
        <HolderAvatar photo={photo} initials={initials} accent={t.accent} textOnAccent={t.textOnAccent} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 8, letterSpacing: "0.28em", color: "rgba(255,255,255,.5)", fontFamily: "var(--font-mono)" }}>HOLDER</div>
          <div style={{ fontFamily: "var(--font-display)", fontWeight: 600, fontSize: 16, marginTop: 2, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{name}</div>
          {role && <div style={{ fontSize: 10.5, color: "rgba(255,255,255,.65)", marginTop: 1 }}>{role}</div>}
        </div>
      </div>

      {/* Divider */}
      <div style={{ position: "relative", zIndex: 4, margin: "12px 20px 8px", height: 1, background: `linear-gradient(90deg,transparent,${t.accent}60,transparent)` }} />

      {/* Premium QR + meta */}
      <div style={{ position: "relative", zIndex: 4, padding: "0 16px", display: "flex", gap: 8, alignItems: "center" }}>
        <PremiumQR serial={serial} accent={t.accent} qrFg={t.qrFg} qrBg={t.qrBg} qrDataUrl={qrDataUrl} />
        <div style={{ flex: 1, fontFamily: "var(--font-mono)", fontSize: 9.5, lineHeight: 1.55, color: "rgba(255,255,255,.78)" }}>
          <div style={{ color: "rgba(255,255,255,.45)", fontSize: 8, letterSpacing: "0.22em" }}>SERIAL</div>
          <div style={{ color: t.accent, fontWeight: 600, fontSize: 10, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{serial}</div>
          <div style={{ marginTop: 6, color: "rgba(255,255,255,.45)", fontSize: 8, letterSpacing: "0.22em" }}>STATUT</div>
          <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
            <span style={{ width: 7, height: 7, borderRadius: 99, background: t.accent }} />
            <span style={{ color: "#fff" }}>ACTIF · LIVE</span>
          </div>
          <div style={{ marginTop: 6, color: "rgba(255,255,255,.45)", fontSize: 8, letterSpacing: "0.22em" }}>SÉCURITÉ</div>
          <div>QR · APPAREIL</div>
        </div>
      </div>

      {/* Footer signature */}
      <div style={{
        position: "absolute", left: 0, right: 0, bottom: 0, zIndex: 4,
        padding: "10px 18px 12px",
        background: "linear-gradient(0deg, rgba(0,0,0,.7), transparent)",
        display: "flex", justifyContent: "space-between", alignItems: "center",
        fontFamily: "var(--font-mono)", fontSize: 8.5, letterSpacing: "0.22em",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none">
            <path d="M12 2l8 4v6c0 5-3.5 8-8 10-4.5-2-8-5-8-10V6z" stroke={t.accent} strokeWidth="1.6" />
            <path d="M9 12l2 2 4-4" stroke={t.accent} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span style={{ color: t.accent, fontWeight: 700 }}>{signatureLabel}</span>
        </div>
        <span style={{ color: "rgba(255,255,255,.45)" }}>v1.0</span>
      </div>

      {/* Subtle shine overlay — opacity only, no mix-blend (export-safe) */}
      <div className="shine" style={{ position: "absolute", inset: 0, zIndex: 3, opacity: 0.18, pointerEvents: "none" }} />
    </article>
  );
}

export const ALL_TIERS = Object.keys(TIERS) as Tier[];
export { TIERS };

export function formatPassSerial(tier: Tier, reference?: string): string {
  const initials = TIERS[tier].initials;
  const compact = (reference ?? "").replace(/[^a-zA-Z0-9]/g, "").toUpperCase();
  const a = (compact.slice(0, 4) || "0000").padEnd(4, "0");
  const b = (compact.slice(4, 8) || "0000").padEnd(4, "0");
  return `INV-${initials}-${a}-${b}`;
}

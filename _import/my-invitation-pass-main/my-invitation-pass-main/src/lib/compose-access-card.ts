import QRCode from "qrcode";
import { PASS_CONFIG, resolveAccessPassType, type AccessPassConfig } from "@/lib/access-pass-config";
import { accessChromeCompletPath } from "@/lib/access-chrome-logos";

const W = 720;
const H = Math.round(720 / 0.62);

export type AccessCardInput = {
  qrPayload: string;
  holderName: string;
  accessTypeLabel: string;
  eventTitle: string;
  dateLabel: string;
  location: string;
  reference?: string;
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

function wrapLine(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let out = text;
  while (out.length > 1 && ctx.measureText(`${out}…`).width > maxWidth) {
    out = out.slice(0, -1);
  }
  return `${out}…`;
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

export function qrToDataUrl(payload: string, width = 280): Promise<string> {
  return new Promise((resolve, reject) => {
    QRCode.toDataURL(
      payload,
      {
        width,
        margin: 1,
        errorCorrectionLevel: "M",
        color: { dark: "#0a0a0a", light: "#ffffff" },
      },
      (err, url) => {
        if (err || !url) reject(err ?? new Error("qr"));
        else resolve(url);
      },
    );
  });
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`image_load:${src}`));
    img.src = src;
  });
}

function canvasToBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    if (typeof canvas.toBlob === "function") {
      canvas.toBlob((blob) => {
        if (blob) resolve(blob);
        else reject(new Error("blob"));
      }, "image/png");
      return;
    }
    try {
      const dataUrl = canvas.toDataURL("image/png");
      fetch(dataUrl)
        .then((res) => res.blob())
        .then(resolve)
        .catch(reject);
    } catch (err) {
      reject(err);
    }
  });
}

export async function composeAccessCardBlob(input: AccessCardInput): Promise<Blob> {
  const type = resolveAccessPassType(input.accessTypeLabel);
  const cfg: AccessPassConfig = PASS_CONFIG[type] ?? PASS_CONFIG.invite;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d", { alpha: false });
  if (!ctx) throw new Error("canvas");

  const qrUrl = await qrToDataUrl(input.qrPayload, 260);
  const [qrImg, logoImg] = await Promise.all([
    loadImage(qrUrl),
    loadImage(accessChromeCompletPath(type)).catch(() =>
      loadImage("/brand/invora-logo-complet-blanc.png"),
    ),
  ]);

  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, cfg.bgColors[0] ?? "#0B0E13");
  g.addColorStop(1, cfg.bgColors[1] ?? cfg.bgColors[0] ?? "#161B24");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  const coverH = Math.round(H * 0.42);
  const coverGrad = ctx.createLinearGradient(0, 0, W, coverH);
  coverGrad.addColorStop(0, cfg.bgColors[0] ?? "#0B0E13");
  coverGrad.addColorStop(1, cfg.accent);
  ctx.fillStyle = coverGrad;
  ctx.fillRect(0, 0, W, coverH);
  ctx.fillStyle = hexAlpha(cfg.accent, 0.2);
  ctx.beginPath();
  ctx.arc(W * 0.85, coverH * 0.2, W * 0.28, 0, Math.PI * 2);
  ctx.fill();
  const veil = ctx.createLinearGradient(0, 0, 0, coverH);
  veil.addColorStop(0, "rgba(0,0,0,0.55)");
  veil.addColorStop(0.45, "rgba(0,0,0,0.12)");
  veil.addColorStop(1, "rgba(0,0,0,0.78)");
  ctx.fillStyle = veil;
  ctx.fillRect(0, 0, W, coverH);

  ctx.textBaseline = "middle";
  const logoH = 64;
  const logoW = Math.round(logoH * (logoImg.width / Math.max(1, logoImg.height)));
  ctx.drawImage(logoImg, 28, 22, logoW, logoH);

  ctx.font = "600 13px sans-serif";
  const chip = cfg.tier;
  const chipW = Math.min(240, Math.max(110, ctx.measureText(chip).width + 28));
  ctx.fillStyle = "rgba(0,0,0,0.45)";
  ctx.fillRect(W - 28 - chipW, 26, chipW, 28);
  ctx.fillStyle = "#ffffff";
  ctx.textAlign = "center";
  ctx.fillText(chip, W - 28 - chipW / 2, 40);
  ctx.textAlign = "left";

  ctx.fillStyle = "rgba(255,255,255,0.72)";
  ctx.font = "600 12px sans-serif";
  ctx.fillText("ACCESS LEVEL", 28, coverH - 58);
  ctx.fillStyle = "#ffffff";
  ctx.font = "700 32px sans-serif";
  ctx.fillText(
    wrapLine(ctx, (input.accessTypeLabel || cfg.label).toUpperCase(), W - 220),
    28,
    coverH - 28,
  );
  ctx.fillStyle = "rgba(255,255,255,0.8)";
  ctx.font = "500 13px sans-serif";
  ctx.textAlign = "right";
  ctx.fillText(cfg.tagline, W - 28, coverH - 28);
  ctx.textAlign = "left";

  const bodyY = coverH + 28;
  const holder = input.holderName.trim() || "Invité";
  ctx.fillStyle = hexAlpha(cfg.accent, 0.28);
  ctx.beginPath();
  ctx.arc(52, bodyY + 28, 28, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = cfg.fg;
  ctx.font = "700 18px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(initialsFromName(holder), 52, bodyY + 30);
  ctx.textAlign = "left";
  ctx.font = "600 11px sans-serif";
  ctx.fillText("HOLDER", 92, bodyY + 8);
  ctx.font = "700 24px sans-serif";
  ctx.fillText(wrapLine(ctx, holder, W - 130), 92, bodyY + 32);
  ctx.fillStyle = cfg.sub;
  ctx.font = "500 15px sans-serif";
  ctx.fillText(wrapLine(ctx, input.accessTypeLabel || cfg.label, W - 130), 92, bodyY + 54);

  const qrSize = 168;
  const qrPad = Math.max(4, Math.round(qrSize * 0.075));
  const qrInner = qrSize - qrPad * 2;
  const qrX = 28;
  const qrY = bodyY + 84;
  const accent = cfg.accent;
  // Cadre sceau — aligné InvoraSealQr app
  ctx.fillStyle = "rgba(8,6,10,0.88)";
  roundRect(ctx, qrX - 4, qrY - 4, qrSize + 8, qrSize + 8, 14);
  ctx.fill();
  ctx.strokeStyle = hexAlpha(accent, 0.92);
  ctx.lineWidth = 1.5;
  ctx.stroke();
  const plateX = qrX;
  const plateY = qrY;
  const sealGrad = ctx.createLinearGradient(plateX, plateY, plateX + qrSize, plateY + qrSize);
  sealGrad.addColorStop(0, hexAlpha(accent, 0.38));
  sealGrad.addColorStop(0.55, hexAlpha(accent, 0.08));
  sealGrad.addColorStop(1, "rgba(8,6,10,0.55)");
  ctx.fillStyle = sealGrad;
  roundRect(ctx, plateX, plateY, qrSize, qrSize, 11);
  ctx.fill();
  ctx.strokeStyle = hexAlpha(accent, 0.42);
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = "#0C0A12";
  roundRect(ctx, plateX + qrPad, plateY + qrPad, qrInner, qrInner, 6);
  ctx.fill();
  ctx.drawImage(qrImg, plateX + qrPad, plateY + qrPad, qrInner, qrInner);
  try {
    const mark = await loadImage("/brand/invora-symbole-card.png");
    const logoSize = Math.round(qrInner * 0.2);
    const well = logoSize + 6;
    const cx = plateX + qrPad + qrInner / 2;
    const cy = plateY + qrPad + qrInner / 2;
    ctx.fillStyle = "rgba(12,10,18,0.82)";
    ctx.beginPath();
    ctx.arc(cx, cy, well / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = hexAlpha(accent, 0.7);
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.drawImage(mark, cx - logoSize / 2, cy - logoSize / 2, logoSize, logoSize);
  } catch {
    /* mark optional */
  }

  const infoX = qrX + qrSize + 28;
  const infoW = W - 28 - infoX;
  const fields: [string, string][] = [
    ["EVENT", input.eventTitle || "Événement"],
    ["GATE", input.location || cfg.gate],
    ["DATE", input.dateLabel || "—"],
  ];
  fields.forEach(([label, value], idx) => {
    const y = qrY + 18 + idx * 72;
    ctx.fillStyle = cfg.sub;
    ctx.font = "600 12px sans-serif";
    ctx.fillText(label, infoX, y);
    ctx.fillStyle = cfg.fg;
    ctx.font = idx === 0 ? "700 22px sans-serif" : "600 18px sans-serif";
    ctx.fillText(wrapLine(ctx, value, infoW), infoX, y + 26);
  });

  ctx.fillStyle = cfg.sub;
  ctx.font = "600 13px sans-serif";
  ctx.fillText(
    `${cfg.serial} · ${(input.reference || "PASS").slice(0, 18).toUpperCase()}`,
    28,
    H - 28,
  );
  ctx.fillStyle = cfg.accent;
  ctx.font = "700 13px sans-serif";
  ctx.textAlign = "right";
  ctx.fillText("VERIFIED", W - 28, H - 28);
  ctx.textAlign = "left";

  return canvasToBlob(canvas);
}

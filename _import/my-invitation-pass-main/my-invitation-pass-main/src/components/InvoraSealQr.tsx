/** Sceau QR circulaire — pastilles déjà dans le PNG (export = écran). */

import { useEffect, useState } from "react";
import QRCode from "qrcode";

export const SEAL_PAPER = "#F6F4EF";
export const SEAL_INK = "#0B0E13";
export const SEAL_GOLD = "#D4AF37";

function hexAlpha(hex: string, alpha: number): string {
  const h = hex.replace("#", "");
  const full = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
  const r = Number.parseInt(full.slice(0, 2), 16);
  const g = Number.parseInt(full.slice(2, 4), 16);
  const b = Number.parseInt(full.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

function isFinder(row: number, col: number, n: number): boolean {
  const hit = (br: number, bc: number) => row >= br && row < br + 7 && col >= bc && col < bc + 7;
  return hit(0, 0) || hit(0, n - 7) || hit(n - 7, 0);
}

function moduleOn(bits: { get?: (row: number, col: number) => boolean } | ArrayLike<number>, n: number, row: number, col: number): boolean {
  if (bits && typeof (bits as { get?: unknown }).get === "function") {
    return Boolean((bits as { get: (row: number, col: number) => boolean }).get(row, col));
  }
  return Boolean((bits as ArrayLike<number>)[row * n + col]);
}

function fillRoundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  fill: string,
) {
  const radius = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  if (typeof ctx.roundRect === "function") {
    ctx.roundRect(x, y, w, h, radius);
  } else {
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + w, y, x + w, y + h, radius);
    ctx.arcTo(x + w, y + h, x, y + h, radius);
    ctx.arcTo(x, y + h, x, y, radius);
    ctx.arcTo(x, y, x + w, y, radius);
    ctx.closePath();
  }
  ctx.fillStyle = fill;
  ctx.fill();
}

function loadMark(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawCircularQr(
  ctx: CanvasRenderingContext2D,
  value: string,
  size: number,
  accent: string,
  mark: HTMLImageElement | null,
) {
  const created = QRCode.create(value, { errorCorrectionLevel: "H" });
  const n = created.modules.size;
  const bits = created.modules.data;
  const quiet = 3;
  const cells = n + quiet * 2;
  const grid = size / Math.SQRT2;
  const cell = grid / cells;
  const origin = (size - cell * cells) / 2;
  const cx = size / 2;
  const cy = size / 2;
  const ring = Math.max(2.2, size * 0.035);
  const paperR = size / 2 - ring;
  const hole = cell * 4.6;

  ctx.clearRect(0, 0, size, size);

  ctx.beginPath();
  ctx.arc(cx, cy, paperR, 0, Math.PI * 2);
  ctx.fillStyle = SEAL_PAPER;
  ctx.fill();

  const corners: Array<[number, number]> = [
    [0, 0],
    [0, n - 7],
    [n - 7, 0],
  ];
  for (const [row, col] of corners) {
    const x = origin + (col + quiet) * cell;
    const y = origin + (row + quiet) * cell;
    fillRoundRect(ctx, x, y, cell * 7, cell * 7, cell * 1.45, SEAL_INK);
    fillRoundRect(ctx, x + cell, y + cell, cell * 5, cell * 5, cell * 1, SEAL_PAPER);
    fillRoundRect(ctx, x + cell * 2, y + cell * 2, cell * 3, cell * 3, cell * 0.55, SEAL_INK);
  }

  ctx.fillStyle = SEAL_INK;
  for (let row = 0; row < n; row += 1) {
    for (let col = 0; col < n; col += 1) {
      if (!moduleOn(bits, n, row, col) || isFinder(row, col, n)) continue;
      const mx = origin + (col + quiet + 0.5) * cell;
      const my = origin + (row + quiet + 0.5) * cell;
      const dx = mx - cx;
      const dy = my - cy;
      if (dx * dx + dy * dy <= hole * hole) continue;
      if (Math.hypot(dx, dy) + cell * 0.4 > paperR - 0.5) continue;
      ctx.beginPath();
      ctx.arc(mx, my, cell * 0.38, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.beginPath();
  ctx.arc(cx, cy, hole, 0, Math.PI * 2);
  ctx.fillStyle = SEAL_PAPER;
  ctx.fill();

  if (mark) {
    const markSize = hole * 1.15;
    ctx.drawImage(mark, cx - markSize / 2, cy - markSize / 2, markSize, markSize);
  }

  ctx.beginPath();
  ctx.arc(cx, cy, paperR + ring / 2, 0, Math.PI * 2);
  ctx.strokeStyle = accent;
  ctx.lineWidth = ring;
  ctx.stroke();
}

async function circularQrDataUrl(
  value: string,
  size: number,
  accent: string,
  markSrc: string,
): Promise<string> {
  const scale = 3;
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(size * scale);
  canvas.height = Math.round(size * scale);
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";
  const mark = await loadMark(markSrc);
  ctx.scale(scale, scale);
  drawCircularQr(ctx, value, size, accent, mark);
  return canvas.toDataURL("image/png");
}

type Props = {
  value?: string | null;
  src?: string | null;
  size?: number;
  accent?: string;
  markSrc?: string;
  label?: string | false;
  className?: string;
};

export function InvoraSealQr({
  value,
  src,
  size = 156,
  accent = SEAL_GOLD,
  markSrc = "/brand/invora-symbole-noir.png",
  label = false,
  className,
}: Props) {
  const payload = value?.trim() || "";
  const [qrUrl, setQrUrl] = useState("");
  useEffect(() => {
    if (!payload) {
      setQrUrl("");
      return;
    }
    let live = true;
    void circularQrDataUrl(payload, size, accent, markSrc).then((url) => {
      if (live) setQrUrl(url);
    });
    return () => {
      live = false;
    };
  }, [payload, size, accent, markSrc]);
  const caption =
    label === false
      ? null
      : typeof label === "string" && label.trim()
        ? label.trim()
        : "INVORA · PASS";

  return (
    <div
      className={className}
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 4,
        flexShrink: 0,
        width: size,
        height: size,
      }}
    >
      {qrUrl ? (
        <img
          src={qrUrl}
          alt=""
          draggable={false}
          width={size}
          height={size}
          style={{ display: "block", width: size, height: size }}
        />
      ) : src ? (
        <img
          src={src}
          alt=""
          draggable={false}
          width={size}
          height={size}
          style={{ display: "block", width: size, height: size }}
        />
      ) : (
        <div style={{ width: size, height: size }} />
      )}
      {caption ? (
        <div
          style={{
            fontSize: 7,
            letterSpacing: "0.24em",
            textTransform: "uppercase",
            color: hexAlpha(accent, 0.78),
            fontWeight: 600,
          }}
        >
          {caption}
        </div>
      ) : null}
    </div>
  );
}

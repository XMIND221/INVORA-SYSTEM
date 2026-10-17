import { toCanvas } from "html-to-image";

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const radius = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("cover_load"));
    img.src = src;
  });
}

function drawCover(ctx: CanvasRenderingContext2D, img: HTMLImageElement, w: number, h: number) {
  const ir = img.naturalWidth / img.naturalHeight;
  const cr = w / h;
  let dw = w;
  let dh = h;
  let dx = 0;
  let dy = 0;
  if (ir > cr) {
    dw = h * ir;
    dx = (w - dw) / 2;
  } else {
    dh = w / ir;
    dy = (h - dh) / 2;
  }
  ctx.drawImage(img, dx, dy, dw, dh);
}

async function rasterizeCard(el: HTMLElement): Promise<HTMLCanvasElement> {
  if (document.fonts?.ready) {
    await document.fonts.ready.catch(() => undefined);
  }
  el.classList.add("exporting", "inv-capture");
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  const options = {
    pixelRatio: 2,
    cacheBust: true,
  };
  try {
    try {
      return await toCanvas(el, { ...options, skipFonts: false });
    } catch {
      return await toCanvas(el, { ...options, skipFonts: true });
    }
  } finally {
    el.classList.remove("exporting", "inv-capture");
  }
}

/**
 * Image enregistrée : 9:16, fond couverture, carte entière (QR visible), jamais coupée.
 */
export async function captureElementPng(
  el: HTMLElement,
  coverUrl?: string | null,
): Promise<Blob> {
  const card = (el.matches("article") ? el : el.querySelector("article")) as HTMLElement | null;
  const target = card ?? el;
  const cardCanvas = await rasterizeCard(target);

  const W = 1080;
  const H = 1920;
  const out = document.createElement("canvas");
  out.width = W;
  out.height = H;
  const ctx = out.getContext("2d");
  if (!ctx) throw new Error("capture_failed");

  ctx.fillStyle = "#0b0e13";
  ctx.fillRect(0, 0, W, H);

  const cover = coverUrl?.trim();
  if (cover) {
    try {
      const img = await loadImage(cover);
      drawCover(ctx, img, W, H);
    } catch {
      /* fond nuit */
    }
    const scrim = ctx.createLinearGradient(0, 0, 0, H);
    scrim.addColorStop(0, "rgba(11,14,19,0.28)");
    scrim.addColorStop(0.45, "rgba(11,14,19,0.52)");
    scrim.addColorStop(1, "rgba(11,14,19,0.82)");
    ctx.fillStyle = scrim;
    ctx.fillRect(0, 0, W, H);
  }

  const side = Math.round(W * 0.12);
  const top = Math.round(H * 0.09);
  const maxW = W - side * 2;
  const maxH = H - top * 2;
  const scale = Math.min(maxW / cardCanvas.width, maxH / cardCanvas.height);
  const dw = Math.round(cardCanvas.width * scale);
  const dh = Math.round(cardCanvas.height * scale);
  const dx = Math.round((W - dw) / 2);
  const dy = top + Math.round((maxH - dh) / 2);
  const radius = Math.round(32 * (dw / 340));

  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.45)";
  ctx.shadowBlur = 48;
  ctx.shadowOffsetY = 18;
  roundRect(ctx, dx, dy, dw, dh, radius);
  ctx.fillStyle = "#0b0e13";
  ctx.fill();
  ctx.restore();

  ctx.save();
  roundRect(ctx, dx, dy, dw, dh, radius);
  ctx.clip();
  ctx.drawImage(cardCanvas, dx, dy, dw, dh);
  ctx.restore();

  const blob = await new Promise<Blob | null>((resolve) => {
    out.toBlob((b) => resolve(b), "image/png");
  });
  if (!blob) throw new Error("capture_failed");
  return blob;
}

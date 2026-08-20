import { toCanvas } from "html-to-image";

export async function captureElementPng(
  el: HTMLElement,
  opts?: { width?: number; height?: number },
): Promise<Blob> {
  const article = (el.matches("article") ? el : el.querySelector("article")) as HTMLElement | null;
  const target = article ?? el;

  if (document.fonts?.ready) {
    await document.fonts.ready.catch(() => undefined);
  }

  target.classList.add("exporting", "inv-capture");
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));

  const width = opts?.width ?? (article ? 340 : target.offsetWidth || 340);
  const height = opts?.height ?? (article ? 580 : target.offsetHeight || 580);

  const options = {
    pixelRatio: 2,
    cacheBust: true,
    backgroundColor: "#0a0a0a",
    width,
    height,
    style: {
      transform: "none",
      width: `${width}px`,
      height: `${height}px`,
    },
  };

  try {
    let canvas: HTMLCanvasElement;
    try {
      canvas = await toCanvas(target, { ...options, skipFonts: false });
    } catch {
      canvas = await toCanvas(target, { ...options, skipFonts: true });
    }
    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob((b) => resolve(b), "image/png");
    });
    if (!blob) throw new Error("capture_failed");
    return blob;
  } finally {
    target.classList.remove("exporting", "inv-capture");
  }
}


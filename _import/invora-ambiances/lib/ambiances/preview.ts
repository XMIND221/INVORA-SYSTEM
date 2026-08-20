// Builds a 1080×1920 mock-kit preview SVG for an ambiance.
// Same generic layout for every ambiance in a family — only palette + texture
// change, proving the ambiance re-themes the kit without touching the layout.

import type { Ambiance, Family } from "./data"
import { textureInner, TEXTURE_TILE } from "./textures"

export const PREVIEW_W = 1080
export const PREVIEW_H = 1920

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")

function fontFor(familyId: string) {
  switch (familyId) {
    case "famille_ceremonies":
      return { family: "Georgia, 'Times New Roman', serif", weight: 400, spacing: 2, upper: false }
    case "business_pro":
      return { family: "Helvetica, Arial, sans-serif", weight: 700, spacing: 6, upper: true }
    case "culture_divertissement":
      return { family: "'Arial Black', Helvetica, sans-serif", weight: 800, spacing: 4, upper: true }
    case "sport":
      return { family: "'Arial Black', Helvetica, sans-serif", weight: 800, spacing: 8, upper: true }
    default:
      return { family: "Georgia, serif", weight: 700, spacing: 6, upper: true }
  }
}

export function buildPreviewSVG(a: Ambiance, f: Family): string {
  const p = a.palette
  const font = fontFor(a.familyId)
  const title = font.upper ? f.sampleTitle.toUpperCase() : f.sampleTitle
  const tile = Math.round(TEXTURE_TILE / 2) // tile texture at 256 for finer detail

  // Photo placeholder occupies the top — neutral so any user photo "shows through".
  const photo = { x: 96, y: 150, w: PREVIEW_W - 192, h: 980 }
  const scrim = 0.13

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${PREVIEW_W}" height="${PREVIEW_H}" viewBox="0 0 ${PREVIEW_W} ${PREVIEW_H}">
<defs>
  <pattern id="tex" patternUnits="userSpaceOnUse" width="${tile}" height="${tile}" viewBox="0 0 ${TEXTURE_TILE} ${TEXTURE_TILE}">
    ${textureInner(a.textureKind, a.textureId, p)}
  </pattern>
  <linearGradient id="photo" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#b9bdc2"/>
    <stop offset="0.5" stop-color="#9aa0a6"/>
    <stop offset="1" stop-color="#7c8186"/>
  </linearGradient>
</defs>

<!-- surface -->
<rect x="0" y="0" width="${PREVIEW_W}" height="${PREVIEW_H}" fill="${p.surface}"/>
<!-- texture overlay -->
<rect x="0" y="0" width="${PREVIEW_W}" height="${PREVIEW_H}" fill="url(#tex)" opacity="${a.textureOpacity}"/>

<!-- double frame (primary) -->
<rect x="40" y="40" width="${PREVIEW_W - 80}" height="${PREVIEW_H - 80}" fill="none" stroke="${p.primary}" stroke-width="6"/>
<rect x="64" y="64" width="${PREVIEW_W - 128}" height="${PREVIEW_H - 128}" fill="none" stroke="${p.accent}" stroke-width="2"/>

<!-- photo placeholder + light scrim (preserve user photo) -->
<rect x="${photo.x}" y="${photo.y}" width="${photo.w}" height="${photo.h}" fill="url(#photo)"/>
<rect x="${photo.x}" y="${photo.y}" width="${photo.w}" height="${photo.h}" fill="${p.ink}" opacity="${scrim}"/>
<rect x="${photo.x}" y="${photo.y}" width="${photo.w}" height="${photo.h}" fill="none" stroke="${p.primary}" stroke-width="4"/>
<text x="${PREVIEW_W / 2}" y="${photo.y + photo.h / 2}" text-anchor="middle" font-family="Helvetica, sans-serif" font-size="34" letter-spacing="3" fill="#ffffff" opacity="0.7">PHOTO</text>

<!-- eyebrow -->
<text x="${PREVIEW_W / 2}" y="1280" text-anchor="middle" font-family="Helvetica, sans-serif" font-size="34" letter-spacing="10" fill="${p.text}">${esc(a.label.toUpperCase())}</text>

<!-- separator -->
<line x1="${PREVIEW_W / 2 - 120}" y1="1330" x2="${PREVIEW_W / 2 + 120}" y2="1330" stroke="${p.accent}" stroke-width="3"/>
<circle cx="${PREVIEW_W / 2}" cy="1330" r="9" fill="${p.accent}"/>

<!-- title -->
<text x="${PREVIEW_W / 2}" y="1470" text-anchor="middle" font-family="${font.family}" font-weight="${font.weight}" font-size="108" letter-spacing="${font.spacing}" fill="${p.ink}">${esc(title)}</text>

<!-- meta -->
<text x="${PREVIEW_W / 2}" y="1580" text-anchor="middle" font-family="Helvetica, sans-serif" font-size="40" letter-spacing="2" fill="${p.text}">${esc(f.sampleMeta)}</text>

<!-- bottom rule + brand -->
<line x1="160" y1="1720" x2="${PREVIEW_W - 160}" y2="1720" stroke="${p.primary}" stroke-width="2" opacity="0.6"/>
<text x="${PREVIEW_W / 2}" y="1800" text-anchor="middle" font-family="Helvetica, sans-serif" font-size="30" letter-spacing="14" fill="${p.text}">I N V O R A</text>

<!-- corner accents -->
<path d="M64 120 L64 64 L120 64" fill="none" stroke="${p.accent}" stroke-width="5"/>
<path d="M${PREVIEW_W - 64} ${PREVIEW_H - 120} L${PREVIEW_W - 64} ${PREVIEW_H - 64} L${PREVIEW_W - 120} ${PREVIEW_H - 64}" fill="none" stroke="${p.accent}" stroke-width="5"/>
</svg>`
}

export function svgToDataUri(svg: string): string {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
}

// Parametric, deterministic, tileable SVG texture generators.
// Each generator returns the INNER svg markup for a 512×512 tile.
// Colors are pulled from the ambiance palette so a texture re-themes with it.

import type { Palette } from "./data"

const SIZE = 512

// Deterministic PRNG (mulberry32) seeded from the texture id so output is stable.
function makeRng(seed: number) {
  let s = seed >>> 0
  return () => {
    s |= 0
    s = (s + 0x6d2b79f5) | 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function seedOf(id: string) {
  let h = 2166136261
  for (let i = 0; i < id.length; i++) {
    h ^= id.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

// Texture overlays are drawn over a colored card, so the texture itself only
// needs accent/ink marks with alpha — the tile background is transparent.
type Gen = (p: Palette, rng: () => number) => string

const grain: Gen = (p, rng) => {
  let out = ""
  const n = 900
  for (let i = 0; i < n; i++) {
    const x = (rng() * SIZE).toFixed(1)
    const y = (rng() * SIZE).toFixed(1)
    const r = (rng() * 1.6 + 0.3).toFixed(2)
    const o = (rng() * 0.5 + 0.12).toFixed(2)
    const c = rng() > 0.5 ? p.accent : p.ink
    out += `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" opacity="${o}"/>`
  }
  return out
}

const dots: Gen = (p) => {
  let out = ""
  const step = 48
  const r = 5
  for (let y = step / 2; y < SIZE; y += step) {
    for (let x = step / 2; x < SIZE; x += step) {
      out += `<circle cx="${x}" cy="${y}" r="${r}" fill="${p.accent}" opacity="0.55"/>`
    }
  }
  return out
}

const halftone: Gen = (p) => {
  let out = ""
  const step = 40
  let row = 0
  for (let y = step / 2; y < SIZE; y += step) {
    row++
    for (let x = step / 2; x < SIZE; x += step) {
      const r = (1.5 + (x / SIZE) * 9).toFixed(2)
      const c = row % 2 ? p.accent : p.primary
      out += `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" opacity="0.5"/>`
    }
  }
  return out
}

const lines: Gen = (p) => {
  let out = ""
  const step = 26
  for (let x = -SIZE; x < SIZE * 2; x += step) {
    out += `<line x1="${x}" y1="0" x2="${x + SIZE}" y2="${SIZE}" stroke="${p.primary}" stroke-width="3" opacity="0.4"/>`
  }
  return out
}

const grid: Gen = (p) => {
  let out = ""
  const step = 56
  for (let x = 0; x <= SIZE; x += step) {
    out += `<line x1="${x}" y1="0" x2="${x}" y2="${SIZE}" stroke="${p.primary}" stroke-width="1.5" opacity="0.35"/>`
  }
  for (let y = 0; y <= SIZE; y += step) {
    out += `<line x1="0" y1="${y}" x2="${SIZE}" y2="${y}" stroke="${p.primary}" stroke-width="1.5" opacity="0.35"/>`
  }
  return out
}

const weave: Gen = (p) => {
  let out = ""
  const step = 32
  let i = 0
  for (let y = 0; y < SIZE; y += step) {
    let j = 0
    for (let x = 0; x < SIZE; x += step) {
      const horiz = (i + j) % 2 === 0
      const c = horiz ? p.primary : p.accent
      if (horiz) {
        out += `<rect x="${x}" y="${y + step * 0.3}" width="${step}" height="${step * 0.4}" fill="${c}" opacity="0.5"/>`
      } else {
        out += `<rect x="${x + step * 0.3}" y="${y}" width="${step * 0.4}" height="${step}" fill="${c}" opacity="0.5"/>`
      }
      j++
    }
    i++
  }
  return out
}

const stripes: Gen = (p) => {
  let out = ""
  const step = 44
  let k = 0
  for (let x = -SIZE; x < SIZE * 2; x += step) {
    const c = k % 3 === 0 ? p.primary : k % 3 === 1 ? p.accent : p.ink
    out += `<polygon points="${x},0 ${x + step * 0.6},0 ${x + step * 0.6 - SIZE},${SIZE} ${x - SIZE},${SIZE}" fill="${c}" opacity="0.4"/>`
    k++
  }
  return out
}

const vein: Gen = (p, rng) => {
  let out = ""
  for (let i = 0; i < 7; i++) {
    const y = rng() * SIZE
    let d = `M -20 ${y.toFixed(1)}`
    let cy = y
    for (let x = 0; x <= SIZE + 40; x += 64) {
      cy += (rng() - 0.5) * 90
      d += ` Q ${(x + 32).toFixed(1)} ${(cy + (rng() - 0.5) * 60).toFixed(1)} ${(x + 64).toFixed(1)} ${cy.toFixed(1)}`
    }
    const c = i % 2 ? p.accent : p.primary
    out += `<path d="${d}" fill="none" stroke="${c}" stroke-width="${(rng() * 2 + 0.6).toFixed(2)}" opacity="0.4"/>`
  }
  return out
}

const waves: Gen = (p) => {
  let out = ""
  const step = 40
  for (let o = 0; o < SIZE; o += step) {
    let d = `M -20 ${o}`
    for (let x = 0; x <= SIZE + 40; x += 80) {
      d += ` q 40 -22 80 0 t 80 0`
    }
    const c = (o / step) % 2 ? p.accent : p.primary
    out += `<path d="${d}" fill="none" stroke="${c}" stroke-width="2.5" opacity="0.35"/>`
  }
  return out
}

const rings: Gen = (p, rng) => {
  let out = ""
  const centers = 5
  for (let i = 0; i < centers; i++) {
    const cx = rng() * SIZE
    const cy = rng() * SIZE
    const c = i % 2 ? p.accent : p.primary
    for (let r = 14; r < 120; r += 18) {
      out += `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r}" fill="none" stroke="${c}" stroke-width="2" opacity="${(0.5 - r / 320).toFixed(2)}"/>`
    }
  }
  return out
}

const rays: Gen = (p) => {
  let out = ""
  const cx = SIZE / 2
  const cy = SIZE / 2
  const n = 36
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2
    const x2 = cx + Math.cos(a) * SIZE
    const y2 = cy + Math.sin(a) * SIZE
    const c = i % 2 ? p.accent : p.primary
    out += `<line x1="${cx}" y1="${cy}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${c}" stroke-width="2.4" opacity="0.3"/>`
  }
  return out
}

const bokeh: Gen = (p, rng) => {
  let out = ""
  const n = 70
  for (let i = 0; i < n; i++) {
    const x = (rng() * SIZE).toFixed(1)
    const y = (rng() * SIZE).toFixed(1)
    const r = (rng() * 26 + 4).toFixed(1)
    const o = (rng() * 0.35 + 0.08).toFixed(2)
    const c = rng() > 0.5 ? p.accent : p.primary
    out += `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" opacity="${o}"/>`
  }
  return out
}

const smoke: Gen = (p, rng) => {
  // soft blurred blobs via filter
  let out = `<filter id="sm" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="18"/></filter><g filter="url(#sm)">`
  const n = 9
  for (let i = 0; i < n; i++) {
    const x = (rng() * SIZE).toFixed(1)
    const y = (rng() * SIZE).toFixed(1)
    const rx = (rng() * 110 + 40).toFixed(1)
    const ry = (rng() * 80 + 30).toFixed(1)
    const o = (rng() * 0.3 + 0.1).toFixed(2)
    const c = rng() > 0.5 ? p.accent : p.primary
    out += `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" opacity="${o}"/>`
  }
  out += `</g>`
  return out
}

const splash: Gen = (p, rng) => {
  let out = ""
  const n = 26
  for (let i = 0; i < n; i++) {
    const cx = rng() * SIZE
    const cy = rng() * SIZE
    const pts: string[] = []
    const spikes = 8 + Math.floor(rng() * 6)
    for (let s = 0; s < spikes; s++) {
      const a = (s / spikes) * Math.PI * 2
      const rad = (rng() * 18 + 6) * (s % 2 ? 0.5 : 1)
      pts.push(`${(cx + Math.cos(a) * rad).toFixed(1)},${(cy + Math.sin(a) * rad).toFixed(1)}`)
    }
    const c = rng() > 0.5 ? p.accent : p.primary
    out += `<polygon points="${pts.join(" ")}" fill="${c}" opacity="${(rng() * 0.4 + 0.15).toFixed(2)}"/>`
  }
  return out
}

const mesh: Gen = (p) => {
  let out = ""
  const step = 64
  for (let y = 0; y <= SIZE; y += step) {
    for (let x = 0; x <= SIZE; x += step) {
      out += `<line x1="${x}" y1="${y}" x2="${x + step}" y2="${y + step}" stroke="${p.primary}" stroke-width="1.4" opacity="0.3"/>`
      out += `<line x1="${x + step}" y1="${y}" x2="${x}" y2="${y + step}" stroke="${p.accent}" stroke-width="1.4" opacity="0.3"/>`
      out += `<circle cx="${x}" cy="${y}" r="2.4" fill="${p.primary}" opacity="0.5"/>`
    }
  }
  return out
}

const perforation: Gen = (p) => {
  let out = ""
  // ticket perforation bands: dashed circles in rows + a dashed cut line
  const step = 30
  for (let y = step; y < SIZE; y += 120) {
    for (let x = step / 2; x < SIZE; x += step) {
      out += `<circle cx="${x}" cy="${y}" r="5" fill="${p.surface}" stroke="${p.primary}" stroke-width="2" opacity="0.55"/>`
    }
  }
  for (let x = 0; x < SIZE; x += step) {
    out += `<rect x="${x}" y="${SIZE / 2 - 1}" width="${step * 0.5}" height="2" fill="${p.accent}" opacity="0.5"/>`
  }
  return out
}

const GENERATORS: Record<string, Gen> = {
  grain,
  dots,
  halftone,
  lines,
  grid,
  weave,
  stripes,
  vein,
  waves,
  rings,
  rays,
  bokeh,
  smoke,
  splash,
  mesh,
  perforation,
}

// Returns the inner markup (no <svg> wrapper) for embedding in a <pattern>.
export function textureInner(textureKind: string, textureId: string, palette: Palette): string {
  const gen = GENERATORS[textureKind] ?? grain
  const rng = makeRng(seedOf(textureId))
  return gen(palette, rng)
}

// Returns a complete, standalone tileable SVG document string for texture.svg.
export function textureSVG(textureKind: string, textureId: string, palette: Palette): string {
  const inner = textureInner(textureKind, textureId, palette)
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${SIZE}" height="${SIZE}" viewBox="0 0 ${SIZE} ${SIZE}">
<!-- INVORA texture: ${textureId} (${textureKind}) — tileable 512×512 -->
${inner}
</svg>`
}

export const TEXTURE_TILE = SIZE

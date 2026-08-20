"use client"

import JSZip from "jszip"
import {
  FAMILIES,
  ROOT_REGISTRY,
  familyRegistry,
  ambianceMeta,
  type Ambiance,
  type Family,
} from "./data"
import { textureSVG } from "./textures"
import { buildPreviewSVG, svgToDataUri, PREVIEW_W, PREVIEW_H } from "./preview"

// Rasterize a preview SVG string to a PNG Blob at full 1080×1920.
async function svgToPngBlob(svg: string): Promise<Blob> {
  const img = new Image()
  img.crossOrigin = "anonymous"
  const uri = svgToDataUri(svg)
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve()
    img.onerror = () => reject(new Error("svg load failed"))
    img.src = uri
  })
  const canvas = document.createElement("canvas")
  canvas.width = PREVIEW_W
  canvas.height = PREVIEW_H
  const ctx = canvas.getContext("2d")
  if (!ctx) throw new Error("no 2d context")
  ctx.drawImage(img, 0, 0, PREVIEW_W, PREVIEW_H)
  return await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("toBlob failed"))), "image/png")
  })
}

const README = `# INVORA — Ambiances Studio

50 ambiances universelles réparties en 5 familles macro (10 par famille).

Chaque ambiance recolore les 5 rôles de palette (primary, accent, surface, text, ink)
et applique une texture overlay, **sans modifier la mise en page** des kits.

## Structure
- \`registry.json\` — index racine des familles et de leurs ambianceIds.
- \`familles/<familyId>/registry.json\` — ordre des 10 ambiances de la famille.
- \`familles/<familyId>/<ambianceId>/\`
  - \`ambiance.meta.json\` — métadonnées (label, swatch, mood, contrastMode, universal…).
  - \`palette.json\` — 5 rôles couleur.
  - \`texture.svg\` — texture tileable 512×512.
  - \`preview.png\` — aperçu kit neutre 1080×1920.

## Intégration INVORA
- Sélection par \`familyId\` de l'événement.
- \`applyStudioTuneToPalette(basePalette, { colorPackId })\` → remplace les 5 rôles.
- \`PremiumTextureOverlay(textureId, palette, opacity)\` par-dessus le kit.

Toutes les ambiances sont \`universal: true\` (jamais filtrées par sous-catégorie).
`

export type ProgressCb = (done: number, total: number, label: string) => void

export async function buildZip(onProgress?: ProgressCb): Promise<Blob> {
  const zip = new JSZip()
  const root = zip.folder("invora-ambiances")!
  root.file("README.md", README)
  root.file("registry.json", JSON.stringify(ROOT_REGISTRY, null, 2))
  const famillesDir = root.folder("familles")!

  const total = FAMILIES.reduce((n, f) => n + f.ambiances.length, 0)
  let done = 0

  for (const family of FAMILIES) {
    const fDir = famillesDir.folder(family.id)!
    fDir.file("registry.json", JSON.stringify(familyRegistry(family), null, 2))

    for (const a of family.ambiances) {
      const aDir = fDir.folder(a.id)!
      aDir.file("ambiance.meta.json", JSON.stringify(ambianceMeta(a), null, 2))
      aDir.file("palette.json", JSON.stringify(a.palette, null, 2))
      aDir.file("texture.svg", textureSVG(a.textureKind, a.textureId, a.palette))

      const png = await svgToPngBlob(buildPreviewSVG(a, family))
      aDir.file("preview.png", png)

      done++
      onProgress?.(done, total, `${family.label} · ${a.label}`)
    }
  }

  return await zip.generateAsync({ type: "blob" })
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export type { Ambiance, Family }

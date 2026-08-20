"use client"

import { useMemo } from "react"
import type { Ambiance, Family } from "@/lib/ambiances/data"
import { buildPreviewSVG, svgToDataUri } from "@/lib/ambiances/preview"

const CONTRAST_LABEL: Record<string, string> = {
  light: "Fond clair",
  dark: "Fond sombre",
  mixed: "Mixte",
}

export function AmbianceCard({ ambiance, family }: { ambiance: Ambiance; family: Family }) {
  const src = useMemo(() => svgToDataUri(buildPreviewSVG(ambiance, family)), [ambiance, family])

  return (
    <figure className="group overflow-hidden rounded-xl border border-border bg-card transition-colors hover:border-primary/60">
      <div className="relative aspect-[9/16] overflow-hidden bg-secondary">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src || "/placeholder.svg"}
          alt={`Aperçu kit neutre avec l'ambiance ${ambiance.label} (${family.label})`}
          className="h-full w-full object-cover"
          loading="lazy"
        />
        <span className="absolute right-2 top-2 rounded-full bg-background/80 px-2 py-0.5 text-[10px] font-medium text-muted-foreground backdrop-blur">
          {CONTRAST_LABEL[ambiance.contrastMode]}
        </span>
      </div>

      <figcaption className="flex flex-col gap-2 p-3">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="truncate text-sm font-semibold text-foreground">{ambiance.label}</h3>
            <p className="truncate text-xs text-muted-foreground">{ambiance.subtitle}</p>
          </div>
          <div className="flex shrink-0 gap-1 pt-0.5" aria-hidden="true">
            {ambiance.swatch.map((c, i) => (
              <span
                key={i}
                className="size-4 rounded-full ring-1 ring-border"
                style={{ backgroundColor: c }}
              />
            ))}
          </div>
        </div>
        <code className="truncate font-mono text-[10px] text-muted-foreground">
          texture: {ambiance.textureId} · op {ambiance.textureOpacity}
        </code>
      </figcaption>
    </figure>
  )
}

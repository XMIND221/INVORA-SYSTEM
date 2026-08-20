"use client"

import { useState } from "react"
import { Download, Loader2, Layers } from "lucide-react"
import { Button } from "@/components/ui/button"
import { FAMILIES, ALL_AMBIANCES } from "@/lib/ambiances/data"
import { buildZip, downloadBlob } from "@/lib/ambiances/export"
import { AmbianceCard } from "@/components/ambiance-card"

export function AmbianceGallery() {
  const [activeId, setActiveId] = useState(FAMILIES[0].id)
  const [busy, setBusy] = useState(false)
  const [progress, setProgress] = useState<{ done: number; total: number; label: string } | null>(null)

  const active = FAMILIES.find((f) => f.id === activeId)!

  async function handleDownload() {
    if (busy) return
    setBusy(true)
    setProgress({ done: 0, total: ALL_AMBIANCES.length, label: "Préparation…" })
    try {
      const blob = await buildZip((done, total, label) => setProgress({ done, total, label }))
      downloadBlob(blob, "invora-ambiances.zip")
    } catch (e) {
      console.log("[v0] zip build error:", e)
    } finally {
      setBusy(false)
      setProgress(null)
    }
  }

  const pct = progress ? Math.round((progress.done / progress.total) * 100) : 0

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-24 sm:px-6">
      {/* header */}
      <header className="flex flex-col gap-6 py-10 sm:py-14">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-2 rounded-full border border-primary/40 bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
            <Layers className="size-3.5" />
            Ambiances Studio
          </span>
          <span className="text-xs text-muted-foreground">5 familles · 10 ambiances chacune · 50 au total</span>
        </div>

        <div className="flex flex-col gap-3">
          <h1 className="text-balance text-4xl font-semibold tracking-tight sm:text-5xl">
            INVORA — Ambiances par famille macro
          </h1>
          <p className="max-w-2xl text-pretty leading-relaxed text-muted-foreground">
            Chaque ambiance recolore les 5 rôles de palette (primary, accent, surface, text, ink) et applique une
            texture overlay tileable, sans toucher la mise en page des kits. Toutes sont universelles sur les
            sous-catégories de leur famille.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <Button onClick={handleDownload} disabled={busy} size="lg" className="gap-2">
            {busy ? <Loader2 className="size-4 animate-spin" /> : <Download className="size-4" />}
            {busy ? "Génération du ZIP…" : "Télécharger le ZIP complet"}
          </Button>
          <span className="text-xs text-muted-foreground">
            invora-ambiances.zip · registry.json + 50 × (meta + palette + texture.svg + preview.png)
          </span>
        </div>

        {progress && (
          <div className="flex flex-col gap-2">
            <div className="h-2 w-full overflow-hidden rounded-full bg-secondary">
              <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${pct}%` }} />
            </div>
            <p className="font-mono text-xs text-muted-foreground">
              {progress.done}/{progress.total} · {progress.label}
            </p>
          </div>
        )}
      </header>

      {/* family tabs */}
      <nav className="sticky top-0 z-10 -mx-4 mb-8 flex gap-2 overflow-x-auto border-b border-border bg-background/90 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6">
        {FAMILIES.map((f) => {
          const isActive = f.id === activeId
          return (
            <button
              key={f.id}
              onClick={() => setActiveId(f.id)}
              className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                isActive
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary text-muted-foreground hover:text-foreground"
              }`}
            >
              {f.label}
            </button>
          )
        })}
      </nav>

      {/* active family meta */}
      <div className="mb-6 flex flex-col gap-1">
        <h2 className="text-xl font-semibold">{active.label}</h2>
        <p className="text-sm text-muted-foreground">{active.tone}</p>
        <p className="mt-1 font-mono text-xs text-muted-foreground">
          Sous-catégories : {active.subcats.join(", ")}
        </p>
      </div>

      {/* grid */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {active.ambiances.map((a) => (
          <AmbianceCard key={a.id} ambiance={a} family={active} />
        ))}
      </div>
    </div>
  )
}

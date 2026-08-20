import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { CreateStudioShell } from "@/components/invora/CreateStudioShell";
import { useState } from "react";
import { Camera, MapPin, Calendar } from "lucide-react";
import { MotherCardPreview } from "@/components/invora/MotherCardPreview";

export const Route = createFileRoute("/evenements/create/essentiel")({
  head: () => ({ meta: [{ title: "Événement — INVORA" }] }),
  component: CreateEssentiel,
});

function CreateEssentiel() {
  const navigate = useNavigate();
  const [title, setTitle] = useState("Gala INVORA 2026");
  const [date, setDate] = useState("2026-11-15T20:00");
  const [location, setLocation] = useState("Dakar, Sénégal");
  const [category, setCategory] = useState("Gala");

  return (
    <CreateStudioShell
      step={3} back="/evenements/create/gestion"
      footer={
        <button
          disabled={!title || !date}
          onClick={() => navigate({ to: "/evenements/create/participants" })}
          className="press h-14 w-full rounded-full bg-[color:var(--foreground)] text-[color:var(--background)] font-semibold disabled:opacity-40"
        >
          Continuer
        </button>
      }
    >
      <h1 className="font-display text-3xl">L'essentiel</h1>
      <div className="mt-5 space-y-3">
        <Field label="Titre">
          <input value={title} onChange={(e) => setTitle(e.target.value)} className={inputCls} />
        </Field>
        <Field label="Date et heure" Icon={Calendar}>
          <input type="datetime-local" value={date} onChange={(e) => setDate(e.target.value)} className={inputCls} />
        </Field>
        <Field label="Lieu" Icon={MapPin}>
          <input value={location} onChange={(e) => setLocation(e.target.value)} className={inputCls} />
        </Field>
        <Field label="Catégorie">
          <select value={category} onChange={(e) => setCategory(e.target.value)} className={inputCls}>
            <option>Gala</option><option>Concert</option><option>Festival</option>
            <option>Conférence</option><option>Soirée</option><option>Mariage</option>
          </select>
        </Field>
        <div className="rounded-2xl border border-dashed border-[color:var(--border-strong)] bg-[color:var(--surface-2)]/40 p-6 text-center">
          <Camera className="mx-auto h-6 w-6 text-[color:var(--muted-foreground)]" />
          <div className="mt-2 text-[13px] text-[color:var(--muted-foreground)]">Photo de couverture</div>
          <button className="mt-2 text-[12px] underline">Choisir un visuel</button>
        </div>
        {title && (
          <div className="pt-3">
            <div className="mb-2 text-[11px] uppercase tracking-[0.2em] text-[color:var(--muted-foreground)]">Aperçu Mother Card</div>
            <MotherCardPreview event={{
              id: "preview", title, universe: "inviter",
              dateLabel: new Date(date).toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }),
              location, category, status: "draft", phase: "preparation",
              coverUrl: "https://images.unsplash.com/photo-1531058020387-3be344556be6?w=800&q=80",
              publicLink: "", secretCode: "",
            }} size="sm" />
          </div>
        )}
      </div>
    </CreateStudioShell>
  );
}

const inputCls = "h-12 w-full rounded-xl border border-[color:var(--border-strong)] bg-[color:var(--card)] px-3 text-[14px] outline-none focus:border-[color:var(--accent-vendre)]";

function Field({ label, Icon, children }: { label: string; Icon?: any; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 flex items-center gap-1.5 text-[11px] uppercase tracking-[0.18em] text-[color:var(--muted-foreground)]">
        {Icon ? <Icon className="h-3 w-3" /> : null}{label}
      </span>
      {children}
    </label>
  );
}

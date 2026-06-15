import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { PhoneShell, Screen } from "@/components/invora/PhoneShell";
import { categories, motherCards } from "@/lib/mock/invora";
import { ArrowLeft, ArrowRight, Check, Mail, ShoppingBag, Sparkles } from "lucide-react";

export const Route = createFileRoute("/mother-cards/create")({
  head: () => ({ meta: [{ title: "INVORA — Nouvelle Mother Card" }] }),
  component: CreateFlow,
});

const styles = [
  { id: "noir", name: "Noir", grad: "linear-gradient(135deg,#0a0a0a,#2a2a2a)" },
  { id: "or", name: "Or", grad: "linear-gradient(135deg,#1a1208,#d4af7a)" },
  { id: "azur", name: "Azur", grad: "linear-gradient(135deg,#0b1b2b,#16d2c5)" },
  { id: "rose", name: "Rose", grad: "linear-gradient(135deg,#1a0d10,#f472b6)" },
  { id: "vert", name: "Forêt", grad: "linear-gradient(135deg,#0a1a14,#22c55e)" },
  { id: "ultra", name: "Ultra", grad: "linear-gradient(135deg,#1a1f3a,#7a3aa8)" },
];

function CreateFlow() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [type, setType] = useState<"invite" | "sell" | null>(null);
  const [cat, setCat] = useState<string | null>(null);
  const [style, setStyle] = useState(styles[5]);
  const [name, setName] = useState("");
  const [date, setDate] = useState("");
  const [place, setPlace] = useState("");
  const [desc, setDesc] = useState("");

  const total = 6;
  const canNext =
    (step === 1 && !!type) ||
    (step === 2 && !!cat) ||
    (step === 3 && !!style) ||
    (step === 4 && name.trim().length > 1 && !!date) ||
    step === 5 ||
    step === 6;

  const next = () => {
    if (step < total) setStep(step + 1);
    else navigate({ to: "/mother-cards/$id", params: { id: motherCards[0].id } });
  };

  return (
    <PhoneShell>
      <Screen>
        <header className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 pt-4">
          <button onClick={() => (step === 1 ? navigate({ to: "/mother-cards" }) : setStep(step - 1))}
            className="grid h-10 w-10 place-items-center rounded-full border border-border bg-surface-2">
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div className="min-w-0">
            <div className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Étape {step} / {total}</div>
            <div className="truncate text-[15px] font-semibold tracking-tight">{titleFor(step)}</div>
          </div>
          <div className="text-[11px] tabular-nums text-muted-foreground">{Math.round((step / total) * 100)}%</div>
        </header>

        <div className="mt-4 h-1 w-full overflow-hidden rounded-full bg-surface-2">
          <div className="h-full bg-foreground transition-all" style={{ width: `${(step / total) * 100}%` }} />
        </div>

        <div className="mt-7 min-h-[420px]">
          {step === 1 && (
            <div className="grid gap-3">
              <Big choice label="Inviter" sub="Liste d'invités, RSVP, badges, pass" icon={<Mail className="h-5 w-5" />} active={type === "invite"} onClick={() => setType("invite")} />
              <Big choice label="Vendre" sub="Billetterie, paiements, scans, revenus" icon={<ShoppingBag className="h-5 w-5" />} active={type === "sell"} onClick={() => setType("sell")} />
              <div className="mt-2 rounded-2xl border border-dashed border-border bg-surface-2/50 p-4 text-[12px] text-muted-foreground">
                Vous pourrez activer l'autre mode plus tard depuis le Hub.
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="grid grid-cols-2 gap-2.5">
              {categories.map((c) => (
                <button key={c} onClick={() => setCat(c)}
                  className={`rounded-2xl border px-3 py-4 text-left text-[13px] transition-colors ${
                    cat === c ? "border-foreground bg-foreground text-background" : "border-border bg-surface-2"
                  }`}>{c}</button>
              ))}
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <div className="overflow-hidden rounded-3xl border border-border-strong h-44" style={{ background: style.grad }}>
                <div className="flex h-full items-end p-5">
                  <div>
                    <div className="text-[10px] uppercase tracking-[0.18em] text-white/75">{cat ?? "Catégorie"}</div>
                    <div className="text-[20px] font-semibold text-white">{name || "Votre événement"}</div>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {styles.map((s) => (
                  <button key={s.id} onClick={() => setStyle(s)}
                    className={`group overflow-hidden rounded-2xl border ${style.id === s.id ? "border-foreground" : "border-border"}`}>
                    <div className="h-16 w-full" style={{ background: s.grad }} />
                    <div className="bg-surface-2 px-2 py-1.5 text-[11px]">{s.name}</div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-3">
              <Field label="Nom de l'événement">
                <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex. Aurora Gala 2026" className="w-full bg-transparent text-[15px] focus:outline-none" />
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Date">
                  <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-full bg-transparent text-[14px] focus:outline-none" />
                </Field>
                <Field label="Lieu">
                  <input value={place} onChange={(e) => setPlace(e.target.value)} placeholder="Ville, salle" className="w-full bg-transparent text-[14px] focus:outline-none" />
                </Field>
              </div>
              <Field label="Description">
                <textarea value={desc} onChange={(e) => setDesc(e.target.value)} rows={4} placeholder="Une phrase pour situer l'événement…" className="w-full resize-none bg-transparent text-[13px] focus:outline-none" />
              </Field>
            </div>
          )}

          {step === 5 && (
            <div className="space-y-4">
              <div className="overflow-hidden rounded-3xl border border-border-strong" style={{ background: style.grad }}>
                <div className="p-6">
                  <div className="text-[10px] uppercase tracking-[0.18em] text-white/75">{cat}</div>
                  <h3 className="mt-1 text-[22px] font-semibold text-white">{name || "Votre événement"}</h3>
                  <div className="mt-1 text-[12px] text-white/75">{place || "Lieu à définir"} · {date || "Date à définir"}</div>
                </div>
                <div className="grid grid-cols-3 gap-2 bg-black/30 p-4">
                  <Mini label={type === "sell" ? "Billets" : "Invités"} value="0" />
                  <Mini label="Scans" value="0" />
                  <Mini label="Équipe" value="1" />
                </div>
              </div>
              <p className="text-center text-[12px] text-muted-foreground">Vous pourrez tout modifier ensuite depuis le Hub.</p>
            </div>
          )}

          {step === 6 && (
            <div className="flex flex-col items-center justify-center py-10 text-center">
              <div className="grid h-16 w-16 place-items-center rounded-full bg-foreground text-background">
                <Sparkles className="h-6 w-6" />
              </div>
              <h3 className="mt-6 text-[20px] font-semibold tracking-tight">Mother Card prête</h3>
              <p className="mt-2 text-[13px] text-muted-foreground text-balance">Publiez pour ouvrir votre Hub et commencer à orchestrer.</p>
            </div>
          )}
        </div>
      </Screen>

      <div className="fixed inset-x-0 bottom-24 z-30 mx-auto max-w-[440px] px-5">
        <button
          disabled={!canNext}
          onClick={next}
          className="flex w-full items-center justify-center gap-2 rounded-full bg-foreground py-3.5 text-[14px] font-semibold text-background disabled:opacity-40"
        >
          {step === total ? <>Publier <Check className="h-4 w-4" /></> : <>Continuer <ArrowRight className="h-4 w-4" /></>}
        </button>
      </div>
    </PhoneShell>
  );
}

function titleFor(s: number) {
  return ["Type d'événement", "Catégorie", "Identité visuelle", "Informations", "Aperçu", "Publication"][s - 1];
}

function Big({ label, sub, icon, active, onClick }: { label: string; sub: string; icon: React.ReactNode; active: boolean; onClick: () => void; choice?: boolean }) {
  return (
    <button onClick={onClick} className={`flex items-center gap-4 rounded-2xl border p-4 text-left transition-colors ${
      active ? "border-foreground bg-surface-3" : "border-border bg-surface-2"
    }`}>
      <div className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ${active ? "bg-foreground text-background" : "bg-surface-3 text-foreground"}`}>{icon}</div>
      <div className="min-w-0 flex-1">
        <div className="text-[15px] font-semibold">{label}</div>
        <div className="truncate text-[12px] text-muted-foreground">{sub}</div>
      </div>
      {active && <Check className="h-4 w-4" />}
    </button>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block rounded-2xl border border-border bg-surface-2 px-4 py-3">
      <div className="mb-1 text-[10px] uppercase tracking-[0.18em] text-muted-foreground">{label}</div>
      {children}
    </label>
  );
}

function Mini({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-white">
      <div className="text-[14px] font-semibold tabular-nums">{value}</div>
      <div className="text-[9px] uppercase tracking-wider text-white/70">{label}</div>
    </div>
  );
}

import { createFileRoute } from "@tanstack/react-router";
import { PhoneShell, Screen, SectionTitle } from "@/components/invora/PhoneShell";
import { account } from "@/lib/mock/invora";
import { Bell, ChevronRight, Eye, Fingerprint, Globe, IdCard, LogOut, Mail, MapPin, Settings, Shield } from "lucide-react";

export const Route = createFileRoute("/account")({
  head: () => ({ meta: [{ title: "INVORA — Compte" }] }),
  component: AccountPage,
});

function AccountPage() {
  return (
    <PhoneShell>
      <Screen>
        <header className="pt-4">
          <div className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">Compte</div>
          <h1 className="text-[26px] font-semibold tracking-tight">{account.name}</h1>
        </header>

        {/* Identité INVORA */}
        <div className="mt-5 rounded-3xl border border-border-strong p-5" style={{ background: "var(--gradient-hero)" }}>
          <div className="flex items-center gap-4">
            <div className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-foreground text-[16px] font-semibold text-background">AM</div>
            <div className="min-w-0">
              <div className="truncate text-[16px] font-semibold">{account.name}</div>
              <div className="truncate text-[12px] text-muted-foreground">{account.handle}</div>
            </div>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2 text-[12px]">
            <div className="inline-flex items-center gap-1.5 text-muted-foreground"><Mail className="h-3.5 w-3.5" /><span className="truncate">{account.email}</span></div>
            <div className="inline-flex items-center gap-1.5 text-muted-foreground"><MapPin className="h-3.5 w-3.5" /><span className="truncate">{account.city}</span></div>
          </div>
        </div>

        {/* Passeport */}
        <SectionTitle eyebrow="Passeport" title="INVORA Pass" />
        <div className="overflow-hidden rounded-3xl border border-border-strong">
          <div className="flex items-center justify-between p-5" style={{ background: "var(--gradient-gold)", color: "#1a1208" }}>
            <div>
              <div className="text-[10px] uppercase tracking-[0.18em]">Identité</div>
              <div className="mt-1 text-[18px] font-semibold tracking-tight">{account.passport.id}</div>
              <div className="mt-0.5 text-[11px]">Émis le {account.passport.issued}</div>
            </div>
            <div className="rounded-full bg-[#1a1208]/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider">{account.passport.level}</div>
          </div>
          <div className="grid grid-cols-3 divide-x divide-border bg-surface-2 text-center">
            <Stat k="Événements" v="42" />
            <Stat k="Pass actifs" v="6" />
            <Stat k="Scans" v="118" />
          </div>
        </div>

        {/* Sections */}
        <SectionTitle eyebrow="Préférences" title="Profil public" />
        <Group>
          <Row icon={Eye} label="Visibilité du profil" hint="Public" />
          <Row icon={Globe} label="Langue" hint="Français" />
          <Row icon={Bell} label="Notifications" hint="Tout" />
        </Group>

        <SectionTitle eyebrow="Sécurité" title="Compte" />
        <Group>
          <Row icon={Shield} label="Vérification en deux étapes" hint="Activée" />
          <Row icon={Fingerprint} label="Face ID / Touch ID" hint="Activé" />
          <Row icon={IdCard} label="Pièce d'identité" hint="Vérifiée" />
          <Row icon={Settings} label="Confidentialité avancée" />
        </Group>

        <button className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl border border-destructive/40 bg-destructive/10 py-3 text-[13px] font-medium text-destructive">
          <LogOut className="h-4 w-4" /> Se déconnecter
        </button>

        <div className="mt-6 pb-2 text-center text-[10px] uppercase tracking-[0.18em] text-muted-foreground">INVORA · v1.0.0</div>
      </Screen>
    </PhoneShell>
  );
}

function Stat({ k, v }: { k: string; v: string }) {
  return (
    <div className="px-2 py-3">
      <div className="text-[15px] font-semibold tabular-nums">{v}</div>
      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{k}</div>
    </div>
  );
}

function Group({ children }: { children: React.ReactNode }) {
  return <div className="overflow-hidden rounded-2xl border border-border bg-surface-2 divide-y divide-border">{children}</div>;
}

function Row({ icon: Icon, label, hint }: { icon: typeof Bell; label: string; hint?: string }) {
  return (
    <button className="flex w-full items-center gap-3 px-4 py-3.5 text-left">
      <Icon className="h-4 w-4 shrink-0 text-muted-foreground" />
      <div className="flex-1 text-[13px]">{label}</div>
      {hint && <div className="text-[12px] text-muted-foreground">{hint}</div>}
      <ChevronRight className="h-4 w-4 text-muted-foreground" />
    </button>
  );
}

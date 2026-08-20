import { createFileRoute } from "@tanstack/react-router";
import React from "react";
import { demo } from "../kits/_shared/demo";

import CulPatrimoine from "../kits/evenement_culturel/patrimoine_journee/KitTemplate";
import CulFestival from "../kits/evenement_culturel/festival_diaspora/KitTemplate";
import CulNuit from "../kits/evenement_culturel/nuit_musee/KitTemplate";
import CulDanse from "../kits/evenement_culturel/story_danse/KitTemplate";
import CulPass from "../kits/evenement_culturel/pass_multi_sites/KitTemplate";
import CulSalon from "../kits/evenement_culturel/salon_litteraire/KitTemplate";
import CulBillet from "../kits/evenement_culturel/billet_culture/KitTemplate";
import CulMarche from "../kits/evenement_culturel/marche_artisan/KitTemplate";
import CulSlam from "../kits/evenement_culturel/slam_poetry/KitTemplate";
import CulRetro from "../kits/evenement_culturel/affiche_retrospective/KitTemplate";

import SpoStade from "../kits/sport/stade_hero/KitTemplate";
import SpoTribune from "../kits/sport/billet_tribune/KitTemplate";
import SpoVIP from "../kits/sport/billet_vip_lodge/KitTemplate";
import SpoPass from "../kits/sport/pass_saison/KitTemplate";
import SpoMatch from "../kits/sport/story_match_day/KitTemplate";
import SpoDerby from "../kits/sport/affiche_derby/KitTemplate";
import SpoFan from "../kits/sport/billet_fan_zone/KitTemplate";
import SpoSeason from "../kits/sport/digital_season_ticket/KitTemplate";
import SpoMarathon from "../kits/sport/affiche_marathon/KitTemplate";
import SpoFinal from "../kits/sport/ticket_final/KitTemplate";

import CulMetaPatrimoine from "../kits/evenement_culturel/patrimoine_journee/kit.meta.json";
import CulMetaFestival from "../kits/evenement_culturel/festival_diaspora/kit.meta.json";
import CulMetaNuit from "../kits/evenement_culturel/nuit_musee/kit.meta.json";
import CulMetaDanse from "../kits/evenement_culturel/story_danse/kit.meta.json";
import CulMetaPass from "../kits/evenement_culturel/pass_multi_sites/kit.meta.json";
import CulMetaSalon from "../kits/evenement_culturel/salon_litteraire/kit.meta.json";
import CulMetaBillet from "../kits/evenement_culturel/billet_culture/kit.meta.json";
import CulMetaMarche from "../kits/evenement_culturel/marche_artisan/kit.meta.json";
import CulMetaSlam from "../kits/evenement_culturel/slam_poetry/kit.meta.json";
import CulMetaRetro from "../kits/evenement_culturel/affiche_retrospective/kit.meta.json";
import SpoMetaStade from "../kits/sport/stade_hero/kit.meta.json";
import SpoMetaTribune from "../kits/sport/billet_tribune/kit.meta.json";
import SpoMetaVIP from "../kits/sport/billet_vip_lodge/kit.meta.json";
import SpoMetaPass from "../kits/sport/pass_saison/kit.meta.json";
import SpoMetaMatch from "../kits/sport/story_match_day/kit.meta.json";
import SpoMetaDerby from "../kits/sport/affiche_derby/kit.meta.json";
import SpoMetaFan from "../kits/sport/billet_fan_zone/kit.meta.json";
import SpoMetaSeason from "../kits/sport/digital_season_ticket/kit.meta.json";
import SpoMetaMarathon from "../kits/sport/affiche_marathon/kit.meta.json";
import SpoMetaFinal from "../kits/sport/ticket_final/kit.meta.json";

export const Route = createFileRoute("/kits")({
  head: () => ({
    meta: [
      { title: "INVORA · Kits visuels" },
      { name: "description", content: "20 identités visuelles premium INVORA — événements culturels et sportifs." },
    ],
  }),
  component: KitsGallery,
});

type FormatKey = "affiche" | "invitation" | "story" | "digital" | "billet";
const FORMATS: Record<FormatKey, { w: number; h: number }> = {
  affiche: { w: 1080, h: 1920 },
  invitation: { w: 1080, h: 1440 },
  story: { w: 1080, h: 1920 },
  digital: { w: 1032, h: 650 },
  billet: { w: 1200, h: 500 },
};

const KITS = [
  { meta: CulMetaPatrimoine, demoKey: "patrimoine_journee", Comp: CulPatrimoine },
  { meta: CulMetaFestival, demoKey: "festival_diaspora", Comp: CulFestival },
  { meta: CulMetaNuit, demoKey: "nuit_musee", Comp: CulNuit },
  { meta: CulMetaDanse, demoKey: "story_danse", Comp: CulDanse },
  { meta: CulMetaPass, demoKey: "pass_multi_sites", Comp: CulPass },
  { meta: CulMetaSalon, demoKey: "salon_litteraire", Comp: CulSalon },
  { meta: CulMetaBillet, demoKey: "billet_culture", Comp: CulBillet },
  { meta: CulMetaMarche, demoKey: "marche_artisan", Comp: CulMarche },
  { meta: CulMetaSlam, demoKey: "slam_poetry", Comp: CulSlam },
  { meta: CulMetaRetro, demoKey: "affiche_retrospective", Comp: CulRetro },
  { meta: SpoMetaStade, demoKey: "stade_hero", Comp: SpoStade },
  { meta: SpoMetaTribune, demoKey: "billet_tribune", Comp: SpoTribune },
  { meta: SpoMetaVIP, demoKey: "billet_vip_lodge", Comp: SpoVIP },
  { meta: SpoMetaPass, demoKey: "pass_saison", Comp: SpoPass },
  { meta: SpoMetaMatch, demoKey: "story_match_day", Comp: SpoMatch },
  { meta: SpoMetaDerby, demoKey: "affiche_derby", Comp: SpoDerby },
  { meta: SpoMetaFan, demoKey: "billet_fan_zone", Comp: SpoFan },
  { meta: SpoMetaSeason, demoKey: "digital_season_ticket", Comp: SpoSeason },
  { meta: SpoMetaMarathon, demoKey: "affiche_marathon", Comp: SpoMarathon },
  { meta: SpoMetaFinal, demoKey: "ticket_final", Comp: SpoFinal },
] as const;

const TARGET_W = 360;

function KitCard({ entry }: { entry: typeof KITS[number] }) {
  const { meta, demoKey, Comp } = entry;
  const fmt = FORMATS[meta.primarySupportKind as FormatKey];
  const scale = TARGET_W / fmt.w;
  const props = demo[demoKey];
  return (
    <article className="rounded-xl bg-card border border-border overflow-hidden flex flex-col">
      <div
        className="bg-muted overflow-hidden"
        style={{ width: TARGET_W, height: fmt.h * scale }}
      >
        <div
          style={{
            width: fmt.w,
            height: fmt.h,
            transform: `scale(${scale})`,
            transformOrigin: "top left",
          }}
        >
          <Comp {...props} />
        </div>
      </div>
      <div className="p-4 flex-1 flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-semibold text-foreground">{meta.label}</h3>
          <span className="text-[10px] tracking-widest uppercase text-muted-foreground bg-secondary px-2 py-1 rounded">
            {meta.primarySupportKind}
          </span>
        </div>
        <p className="text-xs text-muted-foreground leading-relaxed">{meta.brief}</p>
        <div className="flex gap-1 flex-wrap mt-1">
          {meta.palette && Object.entries(meta.palette).map(([k, v]) => (
            <span key={k} title={`${k} ${v}`} className="w-4 h-4 rounded-full border border-border" style={{ backgroundColor: v as string }} />
          ))}
        </div>
        <div className="flex gap-1 flex-wrap">
          {meta.tags?.map((t: string) => (
            <span key={t} className="text-[10px] uppercase tracking-wider text-muted-foreground border border-border rounded px-1.5 py-0.5">{t}</span>
          ))}
        </div>
      </div>
    </article>
  );
}

function KitsGallery() {
  const cultural = KITS.filter((k) => k.meta.categorySlug === "evenement_culturel");
  const sport = KITS.filter((k) => k.meta.categorySlug === "sport");
  return (
    <main className="min-h-screen bg-background">
      <header className="border-b border-border px-8 py-10 max-w-7xl mx-auto">
        <p className="text-xs tracking-[0.4em] uppercase text-muted-foreground">INVORA · Marketplace Kits</p>
        <h1 className="mt-3 text-4xl md:text-5xl font-semibold tracking-tight text-foreground">
          20 identités visuelles premium
        </h1>
        <p className="mt-3 text-sm text-muted-foreground max-w-2xl">
          Composants React Native (`react-native-web` pour preview). 10 kits culturels + 10 kits sportifs, chaque kit
          ayant une composition unique et une palette ajustable via props.
        </p>
      </header>

      <section className="max-w-7xl mx-auto px-8 py-12">
        <h2 className="text-xs tracking-[0.4em] uppercase text-muted-foreground mb-6">Événement culturel · 10 kits</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {cultural.map((k) => <KitCard key={k.meta.name} entry={k} />)}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-8 pb-20">
        <h2 className="text-xs tracking-[0.4em] uppercase text-muted-foreground mb-6">Événement sportif · 10 kits</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sport.map((k) => <KitCard key={k.meta.name} entry={k} />)}
        </div>
      </section>
    </main>
  );
}

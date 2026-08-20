// @ts-nocheck
/**
 * INVORA — Cartes d'accès premium pour Expo / React Native.
 *
 * Réutilise la couche de données partagée (types/universes/roles) et reproduit
 * les 8 familles de formes avec react-native-svg + expo-linear-gradient.
 *
 * Ce fichier n'est PAS importé par l'app web (react-native n'y est pas installé),
 * d'où le `@ts-nocheck`. Copiez-le dans votre projet Expo et retirez cette ligne.
 */
import React from "react";
import { View, Text, Image, StyleSheet } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Svg, { Rect, Circle } from "react-native-svg";

import type { CardModel, CardSpec, Holder, Universe } from "@/lib/invora/types";
import { EVENT_META, makeHolder } from "@/lib/invora/roles";

/* ---------- modèle (identique au web) ---------- */
export function buildNativeModel(spec: CardSpec, universe: Universe, filled = true): CardModel {
  const meta = EVENT_META[universe.id];
  const holder: Holder | undefined = filled ? makeHolder(universe.id, spec) : undefined;
  return { spec, universe, holder, eventName: meta.name, eventDate: meta.date };
}

function accentOf(m: CardModel) {
  return m.spec.accentShift ?? m.universe.accent;
}

function hashStr(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/* ---------- QR déterministe (mêmes modules que le web) ---------- */
export function Qr({ value, size = 72, color = "#fff" }: { value: string; size?: number; color?: string }) {
  const N = 25;
  const cell = size / N;
  const seed = hashStr(value || "INVORA");
  const isFinder = (r: number, c: number) => {
    const box = (br: number, bc: number) => r >= br && r < br + 7 && c >= bc && c < bc + 7;
    return box(0, 0) || box(0, N - 7) || box(N - 7, 0);
  };
  const rects: JSX.Element[] = [];
  for (let r = 0; r < N; r++) {
    for (let c = 0; c < N; c++) {
      if (isFinder(r, c)) continue;
      if (hashStr(`${seed}:${r}:${c}`) % 100 < 46) {
        rects.push(
          <Rect
            key={`${r}-${c}`}
            x={c * cell + cell * 0.12}
            y={r * cell + cell * 0.12}
            width={cell * 0.76}
            height={cell * 0.76}
            rx={cell * 0.3}
            fill={color}
          />,
        );
      }
    }
  }
  const finder = (br: number, bc: number) => (
    <React.Fragment key={`f${br}-${bc}`}>
      <Rect x={bc * cell} y={br * cell} width={cell * 7} height={cell * 7} rx={cell * 1.6} fill={color} />
      <Rect x={(bc + 2) * cell} y={(br + 2) * cell} width={cell * 3} height={cell * 3} rx={cell * 0.7} fill={color} />
    </React.Fragment>
  );
  return (
    <Svg width={size} height={size}>
      {rects}
      {finder(0, 0)}
      {finder(0, N - 7)}
      {finder(N - 7, 0)}
    </Svg>
  );
}

/* ---------- code-barres ---------- */
export function Barcode({ value, width = 150, height = 26, color = "#fff" }) {
  const seed = hashStr(value || "INVORA");
  const bars: JSX.Element[] = [];
  let x = 0, i = 0;
  while (x < width) {
    const w = 1 + (hashStr(`${seed}:${i}`) % 4);
    if (i % 2 === 0) bars.push(<Rect key={i} x={x} y={0} width={w} height={height} fill={color} />);
    x += w + (1 + (hashStr(`${seed}:g:${i}`) % 2));
    i++;
  }
  return <Svg width={width} height={height}>{bars}</Svg>;
}

/* ---------- atomes ---------- */
function Field({ label, value, color, muted, align = "left" }) {
  return (
    <View style={{ alignItems: align === "right" ? "flex-end" : "flex-start" }}>
      <Text style={[s.mono, { fontSize: 8.5, letterSpacing: 1.2, color: muted }]}>{label.toUpperCase()}</Text>
      <Text style={[s.display, { fontSize: 13, fontWeight: "600", color: value ? color : muted, marginTop: 2 }]} numberOfLines={1}>
        {value ?? "—"}
      </Text>
    </View>
  );
}

function Chip({ label, accent, color }) {
  return (
    <View style={{ borderWidth: 1, borderColor: accent + "55", backgroundColor: accent + "22", borderRadius: 999, paddingHorizontal: 8, paddingVertical: 3, marginRight: 6, marginBottom: 6 }}>
      <Text style={[s.mono, { fontSize: 9, letterSpacing: 0.8, color }]}>{label.toUpperCase()}</Text>
    </View>
  );
}

function Brand({ color }) {
  return <Text style={[s.display, { fontSize: 12, fontWeight: "700", letterSpacing: 5, color }]}>INVORA</Text>;
}

/* ---------- carte (dispatch simplifié RN) ----------
   Les 8 familles partagent ce conteneur ; la variation se fait par la prop
   `family`. Les layouts détaillés (perforation, holo, scanline) se branchent
   ici en suivant la version web — marqueurs `// ANIM` pour reanimated. */
export function InvoraCardNative({ model }: { model: CardModel }) {
  const u = model.universe;
  const accent = accentOf(model);
  const { holder, spec, eventName } = model;
  const text = u.text, muted = u.textMuted, line = u.line;
  const vertical = spec.family === "vertical" || spec.family === "operational" || spec.family === "media" || spec.family === "access";
  const w = vertical ? 300 : 350;
  const minH = vertical ? 440 : 214;

  return (
    <View style={[s.card, { width: w, minHeight: minH, shadowColor: accent }]}>
      <LinearGradient colors={gradientFor(u)} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
      {/* ANIM: <LinearGradient> de sheen translatée (shine) / holo */}
      <View style={{ flex: 1, padding: 22 }}>
        <View style={s.row}>
          <Brand color={text} />
          <Text style={[s.mono, { fontSize: 9, color: muted, letterSpacing: 1.2 }]}>
            {spec.category === "ticket" ? "E-TICKET" : spec.clearance}
          </Text>
        </View>

        <Text style={[s.mono, { fontSize: 9.5, color: muted, letterSpacing: 1.6, marginTop: 22 }]}>
          {eventName.toUpperCase()}
        </Text>
        <Text style={[s.display, { fontSize: 46, fontWeight: "700", color: roleColor(spec, accent, text), marginTop: 8 }]}>
          {spec.label.toUpperCase()}
        </Text>
        <Text style={[s.display, { fontSize: 13, fontWeight: "600", color: accent, marginTop: 6 }]}>
          {spec.tagline}
        </Text>

        {spec.zones?.length ? (
          <View style={{ flexDirection: "row", flexWrap: "wrap", marginTop: 16 }}>
            {spec.zones.map((z) => <Chip key={z} label={z} accent={accent} color={text} />)}
          </View>
        ) : null}

        <View style={[s.row, { marginTop: "auto", alignItems: "flex-end" }]}>
          <View>
            <Field label="Titulaire" value={holder?.name} color={text} muted={muted} />
            <View style={{ height: 8 }} />
            <Field label={spec.category === "ticket" ? "Place" : "Porte"} value={holder?.seat ?? holder?.gate} color={text} muted={muted} />
            <Text style={[s.mono, { fontSize: 10, color: text, marginTop: 10 }]}>{holder?.uid ?? "—"}</Text>
          </View>
          <View style={{ padding: 7, borderRadius: 12, borderWidth: 1, borderColor: line }}>
            <Qr value={holder?.uid ?? spec.key} size={70} color={text} />
          </View>
        </View>
      </View>
    </View>
  );
}

function roleColor(spec: CardSpec, accent: string, text: string) {
  return spec.family === "prestige" || spec.family === "holographic" ? accent : text;
}

/** Convertit le gradient web (radial) en stops linéaires exploitables par RN. */
function gradientFor(u: Universe): string[] {
  return [u.bgSolid, u.bgSolid, "#000000"].length ? deriveStops(u) : [u.bgSolid];
}
function deriveStops(u: Universe): string[] {
  // approximation 3 stops du fond premium
  return [shade(u.bgSolid, 18), u.bgSolid, shade(u.bgSolid, -10)];
}
function shade(hex: string, pct: number): string {
  const n = parseInt(hex.replace("#", ""), 16);
  const r = Math.max(0, Math.min(255, (n >> 16) + pct));
  const g = Math.max(0, Math.min(255, ((n >> 8) & 255) + pct));
  const b = Math.max(0, Math.min(255, (n & 255) + pct));
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, "0")}`;
}

const s = StyleSheet.create({
  card: {
    borderRadius: 22,
    overflow: "hidden",
    shadowOpacity: 0.4,
    shadowRadius: 30,
    shadowOffset: { width: 0, height: 18 },
    elevation: 12,
  },
  row: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  display: { fontFamily: "SpaceGrotesk_700Bold" },
  mono: { fontFamily: "JetBrainsMono_400Regular" },
});

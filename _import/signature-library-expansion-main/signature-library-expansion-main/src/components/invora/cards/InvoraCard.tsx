// INVORA — dispatcher : choisit la famille de forme selon la carte,
// et assemble le modèle (rôle × univers) prêt à rendre.
import type { CardComponentProps, CardModel, CardSpec, Holder, Universe } from "@/lib/invora/types";
import { EVENT_META, makeHolder } from "@/lib/invora/roles";
import {
  AccessControlCard,
  ExecutivePass,
  GlassCard,
  HolographicCard,
  MediaBadge,
  OperationalCard,
  PrestigeCard,
  VerticalPass,
} from "./families";

const REGISTRY = {
  vertical: VerticalPass,
  glass: GlassCard,
  media: MediaBadge,
  prestige: PrestigeCard,
  executive: ExecutivePass,
  operational: OperationalCard,
  holographic: HolographicCard,
  access: AccessControlCard,
} as const;

export function buildModel(spec: CardSpec, universe: Universe, filled = true): CardModel {
  const meta = EVENT_META[universe.id];
  const holder: Holder | undefined = filled ? makeHolder(universe.id, spec) : undefined;
  return { spec, universe, holder, eventName: meta.name, eventDate: meta.date };
}

export function InvoraCard({ model, mobile }: CardComponentProps) {
  const Component = REGISTRY[model.spec.family];
  return <Component model={model} mobile={mobile} />;
}

import type { ComponentType } from "react";
import type { KitMeta, KitProps } from "./types";
import { DEMO_COVERS } from "./types";

// Conference
import KeynoteStage from "./conference/keynote_stage/KitTemplate";
import KeynoteStageMeta from "./conference/keynote_stage/kit.meta.json";
import SpeakerCard from "./conference/speaker_card/KitTemplate";
import SpeakerCardMeta from "./conference/speaker_card/kit.meta.json";
import AgendaMinimal from "./conference/agenda_minimal/KitTemplate";
import AgendaMinimalMeta from "./conference/agenda_minimal/kit.meta.json";
import InnovationLab from "./conference/innovation_lab/KitTemplate";
import InnovationLabMeta from "./conference/innovation_lab/kit.meta.json";
import SummitCorporate from "./conference/summit_corporate/KitTemplate";
import SummitCorporateMeta from "./conference/summit_corporate/kit.meta.json";
import BadgeAcces from "./conference/badge_acces/KitTemplate";
import BadgeAccesMeta from "./conference/badge_acces/kit.meta.json";
import ThoughtLeader from "./conference/thought_leader/KitTemplate";
import ThoughtLeaderMeta from "./conference/thought_leader/kit.meta.json";
import PanelDiscussion from "./conference/panel_discussion/KitTemplate";
import PanelDiscussionMeta from "./conference/panel_discussion/kit.meta.json";
import TechFuture from "./conference/tech_future/KitTemplate";
import TechFutureMeta from "./conference/tech_future/kit.meta.json";
import ForumAcademique from "./conference/forum_academique/KitTemplate";
import ForumAcademiqueMeta from "./conference/forum_academique/kit.meta.json";

// Seminaire
import RetraiteCalme from "./seminaire/retraite_calme/KitTemplate";
import RetraiteCalmeMeta from "./seminaire/retraite_calme/kit.meta.json";
import WorkshopFocus from "./seminaire/workshop_focus/KitTemplate";
import WorkshopFocusMeta from "./seminaire/workshop_focus/kit.meta.json";
import ExecutiveBoard from "./seminaire/executive_board/KitTemplate";
import ExecutiveBoardMeta from "./seminaire/executive_board/kit.meta.json";
import ParcoursLearning from "./seminaire/parcours_learning/KitTemplate";
import ParcoursLearningMeta from "./seminaire/parcours_learning/kit.meta.json";
import StoryCohorte from "./seminaire/story_cohorte/KitTemplate";
import StoryCohorteMeta from "./seminaire/story_cohorte/kit.meta.json";
import BilletSession from "./seminaire/billet_session/KitTemplate";
import BilletSessionMeta from "./seminaire/billet_session/kit.meta.json";
import CercleMentor from "./seminaire/cercle_mentor/KitTemplate";
import CercleMentorMeta from "./seminaire/cercle_mentor/kit.meta.json";
import StrategyOffsite from "./seminaire/strategy_offsite/KitTemplate";
import StrategyOffsiteMeta from "./seminaire/strategy_offsite/kit.meta.json";
import Certification from "./seminaire/certification/KitTemplate";
import CertificationMeta from "./seminaire/certification/kit.meta.json";
import SemaineIntensive from "./seminaire/semaine_intensive/KitTemplate";
import SemaineIntensiveMeta from "./seminaire/semaine_intensive/kit.meta.json";

export type KitEntry = {
  meta: KitMeta;
  Component: ComponentType<KitProps>;
  demo: KitProps;
};

const CONF_DEMO = {
  title: "Africa Tech Summit 2026",
  subtitle: "Souveraineté numérique, IA appliquée et nouvelles routes africaines de la donnée.",
  dateLabel: "12 — 14 Mars 2026",
  location: "Abidjan, Côte d'Ivoire",
  locationAddress: "Sofitel Hôtel Ivoire · Boulevard Hassan II, Cocody",
  organizer: "INVORA Labs",
};

const SEM_DEMO = {
  title: "Bâtir des Dirigeants",
  subtitle: "Une cohorte fermée pour penser, décider et engager dans la durée.",
  dateLabel: "08 — 12 Avril 2026",
  location: "Saly, Sénégal",
  locationAddress: "Royal Saly Resort · Route de Mbour",
  organizer: "INVORA Académie",
};

function entry(
  meta: KitMeta,
  Component: ComponentType<KitProps>,
  demo: Omit<KitProps, "palette" | "coverUri">,
  coverUri: string,
): KitEntry {
  return { meta: meta as KitMeta, Component, demo: { ...demo, coverUri, palette: meta.palette } };
}

export const KITS: KitEntry[] = [
  // CONFERENCE
  entry(KeynoteStageMeta as KitMeta, KeynoteStage, CONF_DEMO, DEMO_COVERS.conference),
  entry(SpeakerCardMeta as KitMeta, SpeakerCard, { ...CONF_DEMO, title: "Aïssa Diallo", subtitle: "Directrice Recherche · Quantum Africa" }, DEMO_COVERS.speaker),
  entry(AgendaMinimalMeta as KitMeta, AgendaMinimal, CONF_DEMO, DEMO_COVERS.conference),
  entry(InnovationLabMeta as KitMeta, InnovationLab, { ...CONF_DEMO, title: "Lab du Futur", subtitle: "48 heures de prototypage sous tension créative." }, DEMO_COVERS.tech),
  entry(SummitCorporateMeta as KitMeta, SummitCorporate, CONF_DEMO, DEMO_COVERS.venue),
  entry(BadgeAccesMeta as KitMeta, BadgeAcces, CONF_DEMO, DEMO_COVERS.conference),
  entry(ThoughtLeaderMeta as KitMeta, ThoughtLeader, { ...CONF_DEMO, title: "Penser l'Afrique de 2050", subtitle: "Réécrire les récits, redessiner les institutions." }, DEMO_COVERS.speaker),
  entry(PanelDiscussionMeta as KitMeta, PanelDiscussion, { ...CONF_DEMO, title: "Le Continent qui Construit", subtitle: "Quatre voix, une fabrique d'avenir." }, DEMO_COVERS.team),
  entry(TechFutureMeta as KitMeta, TechFuture, { ...CONF_DEMO, title: "// init africa.future", subtitle: "Manifeste pour une tech enracinée." }, DEMO_COVERS.tech),
  entry(ForumAcademiqueMeta as KitMeta, ForumAcademique, { ...CONF_DEMO, title: "Forum des Savoirs Croisés", subtitle: "Rencontres entre chercheurs et bâtisseurs." }, DEMO_COVERS.conference),

  // SEMINAIRE
  entry(RetraiteCalmeMeta as KitMeta, RetraiteCalme, { ...SEM_DEMO, title: "La Pause des Bâtisseurs", subtitle: "Trois jours pour reposer le regard." }, DEMO_COVERS.nature),
  entry(WorkshopFocusMeta as KitMeta, WorkshopFocus, { ...SEM_DEMO, title: "Atelier Décision Stratégique", subtitle: "Cadres, outils, scénarios — sans détour." }, DEMO_COVERS.workshop),
  entry(ExecutiveBoardMeta as KitMeta, ExecutiveBoard, SEM_DEMO, DEMO_COVERS.venue),
  entry(ParcoursLearningMeta as KitMeta, ParcoursLearning, { ...SEM_DEMO, title: "Devenir Leader Augmenté", subtitle: "Un parcours en cinq temps, calibré pour dirigeants." }, DEMO_COVERS.workshop),
  entry(StoryCohorteMeta as KitMeta, StoryCohorte, { ...SEM_DEMO, title: "Cohorte 04 · Promotion Baobab", subtitle: "Vingt-quatre dirigeants, un même horizon." }, DEMO_COVERS.team),
  entry(BilletSessionMeta as KitMeta, BilletSession, { ...SEM_DEMO, title: "Session Atelier · Salle Baobab" }, DEMO_COVERS.workshop),
  entry(CercleMentorMeta as KitMeta, CercleMentor, { ...SEM_DEMO, title: "Cercle du Mentor · Vol. III", subtitle: "Accès strictement nominatif." }, DEMO_COVERS.speaker),
  entry(StrategyOffsiteMeta as KitMeta, StrategyOffsite, { ...SEM_DEMO, title: "Offsite Cap 2030", subtitle: "Trois jours pour fixer le cap d'une décennie." }, DEMO_COVERS.venue),
  entry(CertificationMeta as KitMeta, Certification, { ...SEM_DEMO, title: "Leadership Augmenté", subtitle: "Programme certifiant INVORA Académie" }, DEMO_COVERS.speaker),
  entry(SemaineIntensiveMeta as KitMeta, SemaineIntensive, { ...SEM_DEMO, title: "Semaine Intensive Stratégie" }, DEMO_COVERS.workshop),
];

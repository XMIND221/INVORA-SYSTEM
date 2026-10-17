// @ts-nocheck
/* Barre de configuration unique au-dessus du plan.
 * Toujours visibles : la disposition et ses deux ou trois réglages essentiels.
 * « Options avancées » (dépliées dans la barre, jamais par-dessus le plan) : mode de calcul, espacement, lieu, zones. */
import { useState, type Dispatch } from 'react';
import {
  GUESTS, LAYOUT_BY, SET_ZONES, SPACING, VENUES, ZONE_BY, effectiveMode, zoneActive, zoneMax,
  type Mode, type PlannerConfig, type PlanStats
} from '../seating';
import type { PlannerAction } from '../state/plannerState';
import { LayoutPicker } from './LayoutPicker';
import { Segmented } from './Segmented';
import { Stepper } from './Stepper';
import { IconChevron, IconReset, IconSliders } from './icons';

interface ConfigBarProps { config: PlannerConfig; stats: PlanStats | null; dispatch: Dispatch<PlannerAction> }

const MODES: { id: Mode; label: string; hint: string }[] = [
  { id: 'tables', label: 'Tables', hint: 'Vous fixez le nombre de tables (ou de rangées) et de places' },
  { id: 'guests', label: 'Invités', hint: 'Vous fixez le nombre d’invités ; les tables sont calculées automatiquement' }
];

/* Mobile : chaque ligne défile horizontalement ; à partir de 640 px elle passe à la ligne. */
/* Réglages essentiels : pleine largeur sur téléphone, jamais coupés. */
const essential = 'w-full sm:w-auto';
const row = 'inv-no-scrollbar flex items-center gap-2 overflow-x-auto px-0.5 sm:flex-wrap sm:overflow-visible';

/** Nombre de réglages avancés qui s'écartent des valeurs par défaut. */
function advancedCount(c: PlannerConfig): number {
  const zones = SET_ZONES.some((z) => zoneActive(z, c.layout) && c.zones[z] > 0);
  return [c.mode !== 'tables' && !!LAYOUT_BY[c.layout].count, c.spacing !== 'auto', c.venue !== 'free', zones].filter(Boolean).length;
}

export function ConfigBar({ config, stats, dispatch }: ConfigBarProps) {
  const [open, setOpen] = useState(false);
  const L = LAYOUT_BY[config.layout], p = config.params[L.id], mode = effectiveMode(config);
  const std = stats?.zones.find((z) => z.id === 'std');
  const active = advancedCount(config);

  return (
    <section aria-label="Configuration du plan" className="flex flex-none flex-col gap-1.5 rounded-[14px] bg-inv-surface p-1.5 pb-2 shadow-[var(--inv-shadow-sm)]">
      <LayoutPicker value={config.layout} onChange={(layout) => dispatch({ type: 'layout', layout })} />

      <div className="flex flex-wrap items-center gap-2 px-0.5">
        {mode === 'tables' && L.count && (
          <Stepper className={essential} label={L.count.label} value={p.count} min={L.count.min} max={L.count.max}
            onChange={(value) => dispatch({ type: 'param', key: 'count', value })} />
        )}
        {mode === 'guests' && (
          <Stepper className={essential} label="Invités" value={config.guests} min={GUESTS.min} max={GUESTS.max}
            onChange={(value) => dispatch({ type: 'guests', value })} />
        )}
        {L.per && (
          <Stepper className={essential} label={L.per.label} value={p.per} min={L.per.min} max={L.per.max}
            onChange={(value) => dispatch({ type: 'param', key: 'per', value })} />
        )}
        {L.balconies && (
          <Stepper className={essential} label={L.balconies.label} value={p.balconies} min={L.balconies.min} max={L.balconies.max}
            onChange={(value) => dispatch({ type: 'param', key: 'balconies', value })} />
        )}

        <button type="button" aria-expanded={open} aria-controls="inv-advanced" onClick={() => setOpen((o) => !o)}
          className={
            'flex h-11 sm:h-10 flex-none items-center gap-2 rounded-[8px] px-3 text-[13px] transition-colors ' +
            (open ? 'bg-copper/14 text-copper-300' : 'text-ink-300 hover:bg-inv-text/6')
          }>
          <IconSliders />
          Options avancées
          {active > 0 && (
            <span className="rounded-full bg-copper-800 px-1.5 text-[11px] leading-[18px] font-semibold tabular-nums text-copper-100"
              aria-label={`${active} réglage${active > 1 ? 's' : ''} actif${active > 1 ? 's' : ''}`}>{active}</span>
          )}
          <span className={'transition-transform duration-150 ' + (open ? 'rotate-180' : '')}><IconChevron /></span>
        </button>

        <button type="button" onClick={() => dispatch({ type: 'reset' })} aria-label="Réinitialiser la configuration" title="Réinitialiser la configuration"
          className="ml-auto flex h-11 sm:h-10 flex-none items-center gap-2 rounded-[8px] px-3 text-[13px] text-copper transition-colors hover:bg-copper/10 active:bg-copper/18">
          <IconReset />
          <span className="hidden sm:inline">Réinitialiser</span>
        </button>
      </div>

      {open && (
        <div id="inv-advanced" role="group" aria-label="Options avancées" className={row + ' border-t border-inv-divider pt-2'}>
          <Segmented
            label="Calculer selon"
            value={mode}
            title={!L.count ? `${L.label} : calculé à partir du nombre d’invités` : undefined}
            options={MODES.map((m) => ({ ...m, disabled: !L.count && m.id === 'tables' }))}
            onChange={(m) => dispatch({ type: 'mode', mode: m })}
          />
          {L.kind !== 'arc' && (
            <Segmented label="Espacement" value={config.spacing} options={SPACING}
              onChange={(spacing) => dispatch({ type: 'spacing', spacing })} />
          )}
          <label className="flex h-11 sm:h-10 min-w-0 flex-none items-center rounded-[8px] bg-inv-bg shadow-[inset_0_0_0_1px_var(--color-inv-divider)]">
            <span className="whitespace-nowrap pl-3 pr-1 text-[12.5px] text-ink-400">Lieu</span>
            <select value={config.venue} onChange={(e) => dispatch({ type: 'venue', venue: e.target.value })}
              className="h-full max-w-[13rem] cursor-pointer truncate rounded-[8px] bg-transparent pl-1 pr-2 text-[13px] text-inv-text [&>option]:bg-inv-surface">
              {VENUES.map((v) => <option key={v.id} value={v.id}>{v.label}{v.cap ? ` · ${v.cap.toLocaleString('fr-FR')}` : ''}</option>)}
            </select>
          </label>
          {SET_ZONES.filter((z) => zoneActive(z, config.layout)).map((z) => (
            <Stepper key={z} label={ZONE_BY[z].label} hint={ZONE_BY[z].hint} swatch={`var(--z-${z})`}
              value={config.zones[z]} min={0} max={zoneMax(config, z)}
              onChange={(value) => dispatch({ type: 'zone', zone: z, value })} />
          ))}
          <span className="flex h-11 sm:h-10 flex-none items-center gap-2 whitespace-nowrap px-2 text-[12.5px] text-ink-400"
            title="Standard reçoit toutes les places non réservées">
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: 'var(--z-std)' }} />
            Standard
            <span className="text-[15px] font-semibold tabular-nums text-inv-text">{std ? std.seated : 0}</span>
          </span>
        </div>
      )}
    </section>
  );
}

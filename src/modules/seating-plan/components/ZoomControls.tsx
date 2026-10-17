// @ts-nocheck
/* Zoom du plan, dans la barre d'état (jamais par-dessus le plan). */
import { ZOOM } from '../state/plannerState';
import { IconFit, IconMinus, IconPlus } from './icons';

interface ZoomControlsProps { zoom: number; fitZoom: number; onZoom: (zoom: number) => void }

const btn = 'flex h-8 min-w-8 items-center justify-center rounded-[8px] px-1.5 text-ink-300 transition-colors hover:bg-copper/12 hover:text-copper-300 active:bg-copper/22';

export function ZoomControls({ zoom, fitZoom, onZoom }: ZoomControlsProps) {
  const canFit = fitZoom < 0.999 && Math.abs(zoom - fitZoom) > 0.01;
  return (
    <span role="group" aria-label="Zoom du plan" className="inline-flex items-center rounded-[8px] shadow-[inset_0_0_0_1px_var(--color-inv-divider)]">
      <button type="button" className={btn} aria-label="Zoom arrière" disabled={zoom <= ZOOM.min} onClick={() => onZoom(zoom / 1.25)}><IconMinus /></button>
      <button type="button" className={btn + ' tabular-nums'} aria-label="Taille lisible (100 %)" title="Taille lisible" onClick={() => onZoom(1)}>{Math.round(zoom * 100)} %</button>
      <button type="button" className={btn} aria-label="Zoom avant" disabled={zoom >= ZOOM.max} onClick={() => onZoom(zoom * 1.25)}><IconPlus /></button>
      {canFit && (
        <button type="button" className={btn + ' gap-1.5'} aria-label="Vue d’ensemble" title="Tout le plan dans la salle" onClick={() => onZoom(fitZoom)}>
          <IconFit /><span className="hidden sm:inline">Vue d’ensemble</span>
        </button>
      )}
    </span>
  );
}

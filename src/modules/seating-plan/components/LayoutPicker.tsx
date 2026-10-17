// @ts-nocheck
/* Sélecteur de disposition : les six dispositions du brief, et un bouton « Autres » qui déplie
 * les dispositions événementielles dans la barre. Groupe radio accessible (flèches), défilement horizontal sur mobile. */
import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { LAYOUTS, LAYOUT_BY, type LayoutDef, type LayoutId } from '../seating';
import { IconChevron, LAYOUT_ICONS } from './icons';

interface LayoutPickerProps { value: LayoutId; onChange: (id: LayoutId) => void }

const CORE = LAYOUTS.filter((l) => l.core), MORE = LAYOUTS.filter((l) => !l.core);
const base = 'flex h-11 flex-[1_0_auto] items-center justify-center gap-2 whitespace-nowrap rounded-[8px] px-3 text-[13px] font-medium transition-[background-color,color,box-shadow] duration-150 ';
const onCls = 'bg-copper/14 text-copper-300 shadow-[inset_0_0_0_1px_var(--color-copper)] hover:bg-copper/20';
const offCls = 'text-ink-300 hover:bg-inv-text/6';

export function LayoutPicker({ value, onChange }: LayoutPickerProps) {
  const ref = useRef<HTMLDivElement>(null);
  const extra = !LAYOUT_BY[value].core;
  const [open, setOpen] = useState(extra);
  // Une disposition « Autres » choisie ailleurs (modèle de lieu) reste visible.
  useEffect(() => { if (extra) setOpen(true); }, [extra]);

  const onKey = (list: LayoutDef[]) => (e: KeyboardEvent) => {
    const d = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const i = Math.max(0, list.findIndex((l) => l.id === value)), next = list[(i + d + list.length) % list.length];
    onChange(next.id);
    ref.current?.querySelector<HTMLButtonElement>(`[data-layout="${next.id}"]`)?.focus();
  };

  const btn = (l: LayoutDef, list: LayoutDef[]) => {
    const on = l.id === value, first = !list.some((x) => x.id === value) && l === list[0];
    return (
      <button key={l.id} type="button" role="radio" aria-checked={on} aria-label={l.label} title={l.label} data-layout={l.id}
        tabIndex={on || first ? 0 : -1} onClick={() => onChange(l.id)} className={base + (on ? onCls : offCls)}>
        {LAYOUT_ICONS[l.id]}
        <span>{l.short}</span>
      </button>
    );
  };

  return (
    <div ref={ref} className="flex flex-col gap-1">
      <div className="inv-no-scrollbar flex gap-1 overflow-x-auto">
        <div role="radiogroup" aria-label="Disposition" onKeyDown={onKey(CORE)} className="flex flex-[1_0_auto] gap-1">
          {CORE.map((l) => btn(l, CORE))}
        </div>
        <button type="button" aria-expanded={open} aria-controls="inv-more-layouts" onClick={() => setOpen((o) => !o)}
          title="Cabaret, banquet, classe, cocktail, amphithéâtre, théâtre"
          className={base + 'flex-none ' + (extra ? onCls : open ? 'bg-inv-text/6 text-ink-200' : offCls)}>
          <span>{extra ? LAYOUT_BY[value].short : 'Autres'}</span>
          <span className={'transition-transform duration-150 ' + (open ? 'rotate-180' : '')}><IconChevron /></span>
        </button>
      </div>
      {open && (
        <div id="inv-more-layouts" role="radiogroup" aria-label="Autres dispositions" onKeyDown={onKey(MORE)}
          className="inv-no-scrollbar flex gap-1 overflow-x-auto">
          {MORE.map((l) => btn(l, MORE))}
        </div>
      )}
    </div>
  );
}

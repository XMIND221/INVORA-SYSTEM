// @ts-nocheck
/* Champ numérique compact : − / saisie / +, flèches haut/bas, Entrée pour valider. */
import { useId, useState, type ReactNode } from 'react';
import { IconMinus, IconPlus } from './icons';

interface StepperProps {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (v: number) => void;
  /** Pastille de couleur (zones). */
  swatch?: string;
  hint?: string;
  suffix?: ReactNode;
  className?: string;
}

const stepBtn =
  'flex h-full w-11 sm:w-10 flex-none items-center justify-center rounded-[8px] text-ink-200 transition-colors ' +
  'hover:bg-copper/12 hover:text-copper-300 active:bg-copper/22 disabled:hover:bg-transparent disabled:hover:text-ink-200';

export function Stepper({ label, value, min, max, onChange, swatch, hint, suffix, className = '' }: StepperProps) {
  const id = useId();
  const [draft, setDraft] = useState<string | null>(null);
  const commit = (raw: string | null) => {
    setDraft(null);
    if (raw) onChange(Math.min(max, Math.max(min, parseInt(raw, 10))));
  };
  const digits = String(max).length;

  return (
    <div className={'flex h-11 sm:h-10 flex-none items-center rounded-[8px] bg-inv-bg shadow-[inset_0_0_0_1px_var(--color-inv-divider)] ' + className} title={hint}>
      <label htmlFor={id} className="mr-auto flex items-center gap-2 whitespace-nowrap pl-3 pr-1.5 text-[12.5px] text-ink-400">
        {swatch && <span className="h-2.5 w-2.5 rounded-full" style={{ background: swatch }} />}
        {label}
      </label>
      <button type="button" className={stepBtn} aria-label={`Diminuer : ${label}`} disabled={value <= min} onClick={() => { setDraft(null); onChange(value - 1); }}>
        <IconMinus />
      </button>
      <input
        id={id}
        type="text"
        inputMode="numeric"
        aria-label={label}
        value={draft ?? String(value)}
        style={{ width: `${Math.max(3, digits) * 0.62 + 1.1}em` }}
        className="h-full bg-transparent p-0 text-center text-[15px] font-semibold tabular-nums text-inv-text caret-copper"
        onChange={(e) => {
          const raw = e.target.value.replace(/\D/g, '').slice(0, digits);
          setDraft(raw);
          const n = parseInt(raw, 10);
          if (raw && n >= min && n <= max) onChange(n);
        }}
        onBlur={() => commit(draft)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') (e.target as HTMLInputElement).blur();
          else if (e.key === 'ArrowUp') { e.preventDefault(); setDraft(null); if (value < max) onChange(value + 1); }
          else if (e.key === 'ArrowDown') { e.preventDefault(); setDraft(null); if (value > min) onChange(value - 1); }
        }}
      />
      <button type="button" className={stepBtn} aria-label={`Augmenter : ${label}`} disabled={value >= max} onClick={() => { setDraft(null); onChange(value + 1); }}>
        <IconPlus />
      </button>
      {suffix}
    </div>
  );
}

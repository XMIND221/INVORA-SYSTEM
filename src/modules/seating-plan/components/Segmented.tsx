// @ts-nocheck
/* Contrôle segmenté Nocturne (radios natifs), utilisé pour le mode et l'espacement. */
import { useId } from 'react';

interface Option<T extends string> { id: T; label: string; hint?: string; disabled?: boolean }
interface SegmentedProps<T extends string> {
  label: string;
  value: T;
  options: Option<T>[];
  onChange: (v: T) => void;
  title?: string;
  className?: string;
}

export function Segmented<T extends string>({ label, value, options, onChange, title, className = '' }: SegmentedProps<T>) {
  const name = useId();
  return (
    <div role="radiogroup" aria-label={label} title={title}
      className={'inline-flex h-11 sm:h-10 flex-none items-stretch overflow-hidden rounded-[8px] bg-inv-bg shadow-[inset_0_0_0_1px_var(--color-inv-divider)] ' + className}>
      <span className="flex items-center whitespace-nowrap pl-3 pr-2.5 text-[12.5px] text-ink-400">{label}</span>
      {options.map((o) => {
        const on = o.id === value;
        return (
          <label key={o.id} title={o.hint}
            className={
              'relative flex cursor-pointer items-center whitespace-nowrap border-l border-inv-divider px-3 text-[13px] transition-colors ' +
              'has-[input:focus-visible]:outline-2 has-[input:focus-visible]:-outline-offset-2 has-[input:focus-visible]:outline-copper ' +
              (on ? 'text-copper-300 shadow-[inset_0_0_0_1px_var(--color-copper)]' : 'text-ink-300 hover:bg-inv-text/7') +
              (o.disabled ? ' pointer-events-none opacity-45' : '')
            }>
            <input type="radio" name={name} className="absolute h-0 w-0 opacity-0" checked={on} disabled={o.disabled} onChange={() => onChange(o.id)} />
            {o.label}
          </label>
        );
      })}
    </div>
  );
}

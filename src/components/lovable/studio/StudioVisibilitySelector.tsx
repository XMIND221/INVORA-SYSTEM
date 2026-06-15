import { Eye, EyeOff, Link2 } from 'lucide-react';
import {
  STUDIO_VISIBILITY_HINT,
  STUDIO_VISIBILITY_OPTIONS,
} from '@/integration/lovable/product-copy';
import type { EventVisibility } from '@/types/event';

const VISIBILITY_ICONS = {
  private: EyeOff,
  unlisted: Link2,
  public: Eye,
} as const;

type StudioVisibilitySelectorProps = {
  value: EventVisibility | undefined;
  onChange: (visibility: EventVisibility) => void;
};

export function StudioVisibilitySelector({ value, onChange }: StudioVisibilitySelectorProps) {
  return (
    <section className="mt-8" aria-labelledby="studio-visibility-heading">
      <div className="mb-3">
        <h2 id="studio-visibility-heading" className="eyebrow">
          Visibilité
        </h2>
        <p className="text-xs text-muted-foreground mt-1">{STUDIO_VISIBILITY_HINT}</p>
      </div>
      <div className="space-y-2">
        {STUDIO_VISIBILITY_OPTIONS.map((opt) => {
          const Icon = VISIBILITY_ICONS[opt.value];
          const selected = value === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => onChange(opt.value)}
              aria-pressed={selected}
              className={`w-full text-left p-4 rounded-xl border flex gap-3 touch-manipulation min-h-[72px] ${
                selected
                  ? 'bg-surface-2 border-border-strong ring-1 ring-foreground/10'
                  : 'bg-surface border-border'
              }`}
            >
              <span
                className={`size-9 rounded-lg flex items-center justify-center shrink-0 ${
                  selected ? 'bg-foreground text-background' : 'bg-surface-2 border border-border'
                }`}
              >
                <Icon className="size-4" strokeWidth={1.5} />
              </span>
              <div>
                <p className="text-sm font-medium">{opt.label}</p>
                <p className="text-[11px] text-muted-foreground mt-0.5 leading-snug">
                  {opt.description}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}

import { UserPlus, Ticket } from 'lucide-react';
import { STUDIO_TYPE_OPTIONS } from '@/integration/lovable/product-copy';
import type { EventUniverse } from '@/types/event';

const ICONS = {
  inviter: UserPlus,
  vendre: Ticket,
} as const;

type StudioTypeSelectorProps = {
  value: EventUniverse | undefined;
  onChange: (universe: EventUniverse) => void;
};

export function StudioTypeSelector({ value, onChange }: StudioTypeSelectorProps) {
  return (
    <section aria-labelledby="studio-type-heading">
      <div className="mb-3">
        <h2 id="studio-type-heading" className="text-sm font-medium">
          Quel type d’expérience créez-vous ?
        </h2>
        <p className="text-xs text-muted-foreground mt-1">
          Un seul choix — INVORA configure la visibilité pour vous.
        </p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {(['inviter', 'vendre'] as const).map((key) => {
          const opt = STUDIO_TYPE_OPTIONS[key];
          const Icon = ICONS[opt.icon];
          const selected = value === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => onChange(key)}
              aria-pressed={selected}
              className={`text-left p-4 rounded-2xl border transition touch-manipulation min-h-[120px] ${
                selected
                  ? 'bg-primary text-primary-foreground border-primary'
                  : 'bg-surface border-border text-foreground'
              }`}
            >
              <div className="flex items-start gap-3">
                <span
                  className={`size-10 rounded-xl flex items-center justify-center shrink-0 ${
                    selected ? 'bg-primary-foreground/15' : 'bg-surface-2 border border-border'
                  }`}
                >
                  <Icon className="size-5" strokeWidth={1.5} />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold tracking-wide uppercase">{opt.title}</p>
                  <p
                    className={`text-xs mt-1 leading-snug ${selected ? 'opacity-90' : 'text-muted-foreground'}`}
                  >
                    {opt.oneLine}
                  </p>
                  <p
                    className={`text-[10px] mt-2 ${selected ? 'opacity-75' : 'text-muted-foreground'}`}
                  >
                    {opt.examples}
                  </p>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}

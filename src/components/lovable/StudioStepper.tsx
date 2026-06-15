import { STUDIO_STEPS } from '@/lib/constants';
import { STUDIO_STEP_LABELS } from '@/integration/lovable/product-copy';

interface StudioStepperProps {
  current: number;
}

export function StudioStepper({ current }: StudioStepperProps) {
  return (
    <div className="mb-6" aria-label={`Étape ${current} sur ${STUDIO_STEPS}`}>
      <div className="flex gap-1 mb-2">
        {Array.from({ length: STUDIO_STEPS }, (_, i) => {
          const step = i + 1;
          const active = step === current;
          const done = step < current;
          return (
            <div
              key={step}
              className={`h-1 flex-1 rounded-full transition ${
                done ? 'bg-foreground' : active ? 'bg-foreground/70' : 'bg-border'
              }`}
            />
          );
        })}
      </div>
      <ol className="flex justify-between gap-1 text-[9px] uppercase tracking-[0.12em] text-muted-foreground">
        {STUDIO_STEP_LABELS.map((label, i) => {
          const step = i + 1;
          const active = step === current;
          const done = step < current;
          return (
            <li
              key={label}
              className={`flex-1 text-center leading-tight ${
                active ? 'text-foreground font-medium' : done ? 'text-foreground/70' : ''
              }`}
            >
              {label}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

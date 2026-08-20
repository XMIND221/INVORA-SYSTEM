import { useEffect, useState } from 'react';
import { renderQrDataUrl } from '@/features/engines/qr.engine';
import { Skeleton } from '@/components/lovable/ui-states';

interface TicketQrDisplayProps {
  payload: string;
  codeLabel: string;
  size?: number;
  /** Accès utilisé/expiré/annulé/remboursé — le QR reste visible mais visuellement neutralisé.
   * La validité réelle est de toute façon revérifiée côté backend au scan. */
  blocked?: boolean;
  blockedLabel?: string;
}

export function TicketQrDisplay({
  payload,
  codeLabel,
  size = 160,
  blocked = false,
  blockedLabel,
}: TicketQrDisplayProps) {
  const [src, setSrc] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    void renderQrDataUrl(payload).then((url) => {
      if (!cancelled) setSrc(url);
    });
    return () => {
      cancelled = true;
    };
  }, [payload]);

  return (
    <div className="p-3 bg-white rounded-2xl flex flex-col items-center relative">
      <div className={blocked ? 'opacity-25' : undefined}>
        {src ? (
          <img src={src} alt="QR billet" width={size} height={size} className="rounded-lg" />
        ) : (
          <Skeleton className="rounded-lg" />
        )}
      </div>
      {blocked && blockedLabel ? (
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="px-3 py-1.5 rounded-full bg-foreground text-background text-[10px] uppercase tracking-[0.2em]">
            {blockedLabel}
          </span>
        </div>
      ) : null}
      <p className="font-mono text-[10px] tracking-[0.3em] mt-4 text-foreground">{codeLabel}</p>
    </div>
  );
}

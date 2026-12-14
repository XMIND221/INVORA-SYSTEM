import { useEffect, useState } from 'react';
import { InvoraSealQr } from '@/components/invora/InvoraSealQr';
import { renderQrDataUrl } from '@/features/engines/qr.engine';
import { useLiveEntryQr } from '@/hooks/useLiveEntryQr';

interface TicketQrDisplayProps {
  payload: string;
  codeLabel: string;
  size?: number;
  /** Accès utiliséé/expiré/annulé/remboursé — le QR reste visible mais visuellement neutralisé.
   * La validité réelle est de toute façon revérifiée côté backend au scan. */
  blocked?: boolean;
  blockedLabel?: string;
  /** Accent chrome du sceau (défaut or INVORA). */
  accent?: string;
}

/**
 * QR claim / wallet web — même sceau que l’app (`InvoraSealQr` · ivoire sur nuit).
 */
export function TicketQrDisplay({
  payload,
  codeLabel,
  size = 168,
  blocked = false,
  blockedLabel,
  accent,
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
    <div className="flex flex-col items-center relative">
      <div className={blocked ? 'opacity-25' : undefined}>
        {src ? (
          <InvoraSealQr src={src} size={size} accent={accent} label={false} />
        ) : (
          <div
            className="animate-pulse rounded-xl bg-surface-2"
            style={{ width: size + 8, height: size + 8 }}
            aria-hidden
          />
        )}
      </div>
      {blocked && blockedLabel ? (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <span className="px-3 py-1.5 rounded-full bg-foreground text-background text-[10px] uppercase tracking-[0.2em]">
            {blockedLabel}
          </span>
        </div>
      ) : null}
      <p className="font-mono text-[10px] tracking-[0.3em] mt-3 text-muted-foreground">{codeLabel}</p>
    </div>
  );
}

/** QR de porte. N’affiche le QR figé que si le renouvellement n’existe pas encore en base. */
export function LiveDoorQr({
  token,
  fallbackPayload,
  codeLabel,
  size,
}: {
  token?: string;
  fallbackPayload: string;
  codeLabel: string;
  size?: number;
}) {
  const live = useLiveEntryQr(token);
  const payload = live.payload ?? (live.allowStatic ? fallbackPayload : null);

  if (live.phase === 'closed') {
    return (
      <div className="flex flex-col items-center py-8 text-center">
        <p className="text-xs text-muted-foreground max-w-xs">
          Cet accès ne peut plus être présenté à l’entrée.
        </p>
        <p className="font-mono text-[10px] tracking-[0.3em] mt-3 text-muted-foreground">{codeLabel}</p>
      </div>
    );
  }

  if (!payload) {
    return (
      <div className="flex flex-col items-center py-8 text-center">
        <p className="text-xs text-muted-foreground max-w-xs">
          Le QR de la porte se prépare. Une photo figée n’ouvre pas l’entrée.
        </p>
        <p className="font-mono text-[10px] tracking-[0.3em] mt-3 text-muted-foreground">{codeLabel}</p>
      </div>
    );
  }

  return <TicketQrDisplay payload={payload} codeLabel={codeLabel} size={size} />;
}

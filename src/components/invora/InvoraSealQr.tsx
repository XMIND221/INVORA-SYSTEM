/** Sceau QR officiel — aligné sur `apps/mobile/components/invora/InvoraSealQr`. */

export const SEAL_IVORY = '#F5EFE0';
export const SEAL_NIGHT = '#0C0A12';
export const SEAL_GOLD = '#D4AF37';

function hexAlpha(hex: string, alpha: number): string {
  const h = hex.replace('#', '');
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  const r = Number.parseInt(full.slice(0, 2), 16);
  const g = Number.parseInt(full.slice(2, 4), 16);
  const b = Number.parseInt(full.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

type Props = {
  src?: string | null;
  size?: number;
  accent?: string;
  markSrc?: string;
  label?: string | false;
  className?: string;
};

export function InvoraSealQr({
  src,
  size = 96,
  accent = SEAL_GOLD,
  markSrc = '/brand/invora-symbole-card.png',
  label = false,
  className,
}: Props) {
  const pad = Math.max(4, Math.round(size * 0.075));
  const qrSize = Math.max(24, size - pad * 2);
  const logoSize = Math.round(qrSize * 0.2);
  const well = logoSize + 6;
  const cornerLen = Math.max(6, Math.round(size * 0.1));
  const hairline = size >= 90 ? 1.6 : 1.15;
  const dot = Math.max(4, Math.round(size * 0.045));
  const caption =
    label === false
      ? null
      : typeof label === 'string' && label.trim()
        ? label.trim()
        : 'INVORA · PASS';

  return (
    <div
      className={className}
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 4,
        flexShrink: 0,
      }}
    >
      <div
        style={{
          borderRadius: 14,
          border: `1.5px solid ${hexAlpha(accent, 0.92)}`,
          background: 'rgba(8,6,10,0.88)',
          boxShadow: `0 4px 14px ${hexAlpha(accent, 0.4)}`,
          padding: 1.5,
        }}
      >
        <div
          style={{
            position: 'relative',
            borderRadius: 11,
            border: `1px solid ${hexAlpha(accent, 0.42)}`,
            padding: pad,
            overflow: 'hidden',
            background: `linear-gradient(135deg, ${hexAlpha(accent, 0.38)}, ${hexAlpha(accent, 0.08)} 55%, rgba(8,6,10,0.55))`,
          }}
        >
          <div
            style={{
              width: qrSize,
              height: qrSize,
              borderRadius: 6,
              overflow: 'hidden',
              background: SEAL_NIGHT,
              position: 'relative',
            }}
          >
            {src ? (
              <img
                src={src}
                alt=""
                draggable={false}
                width={qrSize}
                height={qrSize}
                style={{
                  display: 'block',
                  width: qrSize,
                  height: qrSize,
                  pointerEvents: 'none',
                  userSelect: 'none',
                }}
              />
            ) : (
              <div style={{ width: qrSize, height: qrSize, background: SEAL_NIGHT }} />
            )}
            <div
              style={{
                position: 'absolute',
                inset: 0,
                display: 'grid',
                placeItems: 'center',
                pointerEvents: 'none',
              }}
            >
              <div
                style={{
                  width: well,
                  height: well,
                  borderRadius: well / 2,
                  border: `1px solid ${hexAlpha(accent, 0.7)}`,
                  background: 'rgba(12,10,18,0.82)',
                  display: 'grid',
                  placeItems: 'center',
                }}
              >
                <img
                  src={markSrc}
                  alt=""
                  draggable={false}
                  width={logoSize}
                  height={logoSize}
                  style={{ width: logoSize, height: logoSize, objectFit: 'contain' }}
                />
              </div>
            </div>
          </div>
          <span
            style={{
              position: 'absolute',
              top: 3,
              left: 3,
              width: cornerLen,
              height: cornerLen,
              borderTop: `${hairline}px solid ${accent}`,
              borderLeft: `${hairline}px solid ${accent}`,
            }}
          />
          <span
            style={{
              position: 'absolute',
              top: 3,
              right: 3,
              width: cornerLen,
              height: cornerLen,
              borderTop: `${hairline}px solid ${accent}`,
              borderRight: `${hairline}px solid ${accent}`,
            }}
          />
          <span
            style={{
              position: 'absolute',
              bottom: 3,
              left: 3,
              width: cornerLen,
              height: cornerLen,
              borderBottom: `${hairline}px solid ${accent}`,
              borderLeft: `${hairline}px solid ${accent}`,
            }}
          />
          <span
            style={{
              position: 'absolute',
              right: 5,
              bottom: 5,
              width: dot,
              height: dot,
              borderRadius: 1,
              background: accent,
            }}
          />
        </div>
      </div>
      {caption ? (
        <div
          style={{
            fontSize: 7,
            letterSpacing: '0.24em',
            textTransform: 'uppercase',
            color: hexAlpha(accent, 0.78),
            fontWeight: 600,
          }}
        >
          {caption}
        </div>
      ) : null}
    </div>
  );
}

import { accessFondSrc, type AccessTypeV3 } from "@/lib/access-v3/resolve";

type Props = {
  type: AccessTypeV3;
  onOpen: () => void;
};

/** Tuile aperçu — même lecture que l’app (étape 6). */
export function ClaimAccessTile({ type, onOpen }: Props) {
  const t = type.tokens;
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={`${type.name}, ${type.label}. Ouvre le détail de l’accès`}
      className="claim-tile"
      style={{ background: t.edge }}
    >
      <img src={accessFondSrc(type)} alt="" className="claim-tile-art" />
      <div className="claim-tile-veil" />
      <div className="claim-tile-head">
        <span className="claim-tile-brand">
          <img src="/brand/invora-symbole-blanc.png" alt="" width={15} height={15} />
          INVORA
        </span>
        {type.metal ? (
          <span className="claim-tile-metal" style={{ color: t.ink, borderColor: t.rimTile }}>
            <span className="claim-tile-dot" style={{ background: t.ink }} />
            {type.metal.label}
          </span>
        ) : null}
      </div>
      <div className="claim-tile-panel">
        <div className="claim-tile-copy">
          <div className="claim-tile-name-row">
            <span style={{ color: t.ink }}>{type.num}</span>
            <strong>{type.name}</strong>
          </div>
          <span className="claim-tile-label">{type.label}</span>
        </div>
        <span className="claim-tile-chev" aria-hidden>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
            <path d="M9 6l6 6-6 6" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      </div>
    </button>
  );
}

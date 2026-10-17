// INVORA — opening animation v3 (1080×1920)
const W = 1080,
  H = 1920;
const BG = '#0B0E13',
  COPPER = '#E87638',
  WHITE = '#FFFFFF';
const MOTION = {
  enter: (from, to, start, end) => animate({
    from,
    to,
    start,
    end,
    ease: Easing.easeOutCubic
  }),
  draw: (from, to, start, end) => animate({
    from,
    to,
    start,
    end,
    ease: Easing.easeInOutExpo
  }),
  snap: (from, to, start, end) => animate({
    from,
    to,
    start,
    end,
    ease: Easing.easeOutExpo
  }),
  pull: (from, to, start, end) => animate({
    from,
    to,
    start,
    end,
    ease: Easing.easeInCubic
  })
};
const SYM = {
  size: 980,
  cx: 540
};
const EYE = {
  fx: 0.678,
  fy: 0.383
};
const WORD = {
  w: 880,
  h: 880 * 250 / 1052,
  y: 1252
};
const SLOG = {
  w: 812,
  y: 1412
};
const band = p => {
  const w = 9,
    k = 22;
  return `polygon(${p - w + k}% 0%, ${p + w + k}% 0%, ${p + w - k}% 100%, ${p - w - k}% 100%)`;
};
const frac = v => v - Math.floor(v);
function useLayout(T) {
  const {
    CUES
  } = useComposition();
  const symY = MOTION.draw(930, 760, CUES.Name - 0.1, CUES.Name + 1.0)(T);
  const eye = {
    x: SYM.cx + (EYE.fx - 0.5) * SYM.size,
    y: symY + (EYE.fy - 0.5) * SYM.size
  };
  return {
    CUES,
    symY,
    eye
  };
}

// Tunnel: rings drawn inward toward the eye, then collapse into it
const RINGS = Array.from({
  length: 14
}, (_, i) => ({
  off: i / 14,
  spin: (i % 2 ? 1 : -1) * (14 + i * 23 % 30),
  copper: i % 3 !== 1,
  dashed: i % 4 === 2,
  pattern: i % 3
}));
function Tunnel({
  T
}) {
  const {
    CUES,
    eye
  } = useLayout(T);
  const env = MOTION.enter(0, 1, 0, 1.0)(T);
  const c = MOTION.pull(0, 1, CUES.Converge, CUES.Reveal)(T);
  if (T >= CUES.Reveal) return null;
  const spinBoost = 1 + c * 5;
  return RINGS.map((r, i) => {
    const ph = frac(T * 0.34 + r.off);
    let rad = 26 * Math.exp((1 - ph) * 4.3);
    rad = rad * (1 - c) + (6 + i * 1.5) * c;
    const op = Math.sin(Math.PI * ph) * env;
    if (op < 0.01) return null;
    const col = r.copper ? COPPER : 'rgba(255,255,255,0.75)';
    const bc = [`${col} transparent ${col} transparent`, `${col} ${col} transparent transparent`, `${col} transparent transparent transparent`][r.pattern];
    return /*#__PURE__*/React.createElement("div", {
      key: i,
      style: {
        position: 'absolute',
        left: eye.x - rad,
        top: eye.y - rad,
        width: rad * 2,
        height: rad * 2,
        borderRadius: '50%',
        borderStyle: r.dashed ? 'dashed' : 'solid',
        borderWidth: r.dashed ? 1.5 : 2,
        borderColor: r.dashed ? 'rgba(255,255,255,0.45)' : bc,
        opacity: Math.min(1, op * 0.9 + c * 0.4),
        transform: `rotate(${T * r.spin * spinBoost}deg)`
      }
    });
  });
}

// Core: the collapsed point of light before the burst
function Core({
  T
}) {
  const {
    CUES,
    eye
  } = useLayout(T);
  const inP = MOTION.pull(0, 1, CUES.Converge + 0.2, CUES.Reveal)(T);
  const out = MOTION.snap(0, 1, CUES.Reveal, CUES.Reveal + 0.5)(T);
  const op = inP * (1 - out);
  if (op <= 0.01) return null;
  const s = 10 + inP * 26 + out * 60;
  return /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      left: eye.x - s,
      top: eye.y - s,
      width: s * 2,
      height: s * 2,
      borderRadius: '50%',
      opacity: op,
      background: `radial-gradient(circle, #fff3ea 0%, ${COPPER} 35%, transparent 70%)`
    }
  });
}

// Burst: anamorphic flare + shockwaves at the moment of reveal
function Burst({
  T
}) {
  const {
    CUES,
    eye
  } = useLayout(T);
  const t0 = CUES.Reveal;
  const flareW = MOTION.snap(0, 1, t0, t0 + 0.7)(T);
  const flareOp = T < t0 ? 0 : 1 - MOTION.enter(0, 1, t0 + 0.15, t0 + 1.1)(T);
  const waves = [0, 0.14].map((d, i) => {
    const p = MOTION.snap(0, 1, t0 + d, t0 + d + 1.4)(T);
    if (p <= 0 || p >= 1) return null;
    const rad = 30 + p * 1400;
    return /*#__PURE__*/React.createElement("div", {
      key: i,
      style: {
        position: 'absolute',
        left: eye.x - rad,
        top: eye.y - rad,
        width: rad * 2,
        height: rad * 2,
        borderRadius: '50%',
        border: `${i ? 1.5 : 3 - p * 2}px solid ${i ? 'rgba(255,255,255,0.8)' : COPPER}`,
        opacity: (1 - p) * 0.75
      }
    });
  });
  return /*#__PURE__*/React.createElement(React.Fragment, null, waves, flareOp > 0.01 && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      left: eye.x - 900 * flareW,
      top: eye.y - 1.5,
      width: 1800 * flareW,
      height: 3,
      opacity: flareOp,
      background: `linear-gradient(90deg, transparent 0%, ${COPPER} 30%, #fff3ea 50%, ${COPPER} 70%, transparent 100%)`
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      left: eye.x - 500 * flareW,
      top: eye.y - 60,
      width: 1000 * flareW,
      height: 120,
      opacity: flareOp * 0.35,
      borderRadius: '50%',
      background: `radial-gradient(ellipse, ${COPPER} 0%, transparent 70%)`
    }
  })));
}

// Symbol: iris opens from the eye, blur-to-sharp, riding copper ring
function Symbol({
  T
}) {
  const {
    CUES,
    symY
  } = useLayout(T);
  const t0 = CUES.Reveal;
  const top = symY - SYM.size / 2;
  const ex = EYE.fx * SYM.size,
    ey = EYE.fy * SYM.size;
  const iris = MOTION.draw(0, 1, t0 - 0.05, t0 + 1.5)(T);
  if (iris <= 0) return null;
  const r = iris * 830;
  const blur = 18 * (1 - MOTION.enter(0, 1, t0 + 0.1, t0 + 1.6)(T));
  const glow = 1 + 1.2 * (1 - MOTION.enter(0, 1, t0, t0 + 1.7)(T));
  const settle = MOTION.enter(1.14, 1, t0, CUES.Name + 0.4)(T);
  const breathe = 1 + 0.012 * MOTION.enter(0, 1, CUES.Name, CUES.Hold + 1.8)(T);
  const sheen = MOTION.draw(-30, 130, t0 + 1.2, t0 + 2.1)(T);
  const ringOp = iris < 1 ? Math.sin(Math.PI * iris) : 0;
  const bloom = MOTION.enter(0, 1, t0 + 0.2, t0 + 1.2)(T) * (1 - MOTION.enter(0, 1, t0 + 1.4, CUES.Name + 1)(T));
  const clip = iris >= 1 ? 'none' : `circle(${r}px at ${ex}px ${ey}px)`;
  return /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      left: SYM.cx - SYM.size / 2,
      top,
      width: SYM.size,
      height: SYM.size,
      transform: `scale(${settle * breathe})`
    }
  }, /*#__PURE__*/React.createElement("img", {
    src: "intro/invora-symbole.png",
    style: {
      position: 'absolute',
      inset: 0,
      width: '100%',
      height: '100%',
      filter: 'blur(40px)',
      opacity: 0.3 * bloom
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      inset: 0,
      clipPath: clip,
      WebkitClipPath: clip
    }
  }, /*#__PURE__*/React.createElement("img", {
    src: "intro/invora-symbole.png",
    style: {
      position: 'absolute',
      inset: 0,
      width: '100%',
      height: '100%',
      filter: blur > 0.05 ? `blur(${blur.toFixed(2)}px) brightness(${glow.toFixed(3)})` : 'none'
    }
  })), /*#__PURE__*/React.createElement("img", {
    src: "intro/invora-symbole.png",
    style: {
      position: 'absolute',
      inset: 0,
      width: '100%',
      height: '100%',
      filter: 'brightness(1.75) saturate(0.85)',
      clipPath: band(sheen),
      opacity: T > t0 + 1.15 && T < t0 + 2.15 ? 1 : 0
    }
  }), ringOp > 0.01 && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      left: ex - r,
      top: ey - r,
      width: r * 2,
      height: r * 2,
      borderRadius: '50%',
      border: `2.5px solid ${COPPER}`,
      opacity: ringOp,
      boxShadow: `0 0 26px ${COPPER}`
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      left: ex - r * 0.93,
      top: ey - r * 0.93,
      width: r * 1.86,
      height: r * 1.86,
      borderRadius: '50%',
      borderStyle: 'solid',
      borderWidth: 1.5,
      borderColor: 'rgba(255,255,255,0.7) transparent rgba(255,255,255,0.7) transparent',
      opacity: ringOp * 0.6,
      transform: `rotate(${T * 90}deg)`
    }
  })));
}

// Halo: slow counter-rotating arcs behind the finished logo
function Halo({
  T
}) {
  const {
    CUES,
    symY
  } = useLayout(T);
  const op = MOTION.enter(0, 1, CUES.Reveal + 1.2, CUES.Name + 1.2)(T);
  if (op <= 0) return null;
  return [470, 540, 620].map((r, i) => /*#__PURE__*/React.createElement("div", {
    key: i,
    style: {
      position: 'absolute',
      left: 540 - r,
      top: symY - r,
      width: r * 2,
      height: r * 2,
      borderRadius: '50%',
      borderStyle: i === 2 ? 'dashed' : 'solid',
      borderWidth: 1,
      borderColor: i === 1 ? `${COPPER} transparent transparent transparent` : i === 2 ? 'rgba(255,255,255,0.35)' : 'rgba(255,255,255,0.6) transparent rgba(255,255,255,0.6) transparent',
      opacity: op * (i === 1 ? 0.35 : 0.12),
      transform: `rotate(${T * (i % 2 ? -8 : 5) + i * 40}deg)`
    }
  }));
}

// Name: wordmark opens from center, blur-to-sharp, then slogan
function Name({
  T
}) {
  const {
    CUES
  } = useLayout(T);
  const wp = MOTION.draw(0, 1, CUES.Name + 0.35, CUES.Name + 1.4)(T);
  const wBlur = 12 * (1 - MOTION.enter(0, 1, CUES.Name + 0.45, CUES.Name + 1.5)(T));
  const wStretch = 1 + 0.16 * (1 - MOTION.enter(0, 1, CUES.Name + 0.35, CUES.Name + 1.6)(T));
  const wSide = (1 - wp) * 50;
  const sheen = MOTION.draw(-30, 130, CUES.Hold + 0.5, CUES.Hold + 1.4)(T);
  const bar = MOTION.draw(0, 1, CUES.Name + 0.2, CUES.Name + 1.3)(T);
  const barOut = MOTION.enter(0, 1, CUES.Name + 1.2, CUES.Name + 1.8)(T);
  const slog = MOTION.enter(0, 1, CUES.Name + 1.15, CUES.Name + 1.9)(T);
  const slogWipe = MOTION.draw(100, 0, CUES.Name + 1.1, CUES.Name + 1.9)(T);
  const lines = MOTION.draw(0, 1, CUES.Name + 1.45, CUES.Hold + 0.4)(T);
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      left: 540 - WORD.w / 2,
      top: WORD.y - WORD.h / 2,
      width: WORD.w,
      height: WORD.h
    }
  }, wp > 0 && /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      inset: 0,
      clipPath: `inset(0 ${wSide}% 0 ${wSide}%)`,
      transform: `scaleX(${wStretch})`,
      opacity: Math.min(1, wp * 2)
    }
  }, /*#__PURE__*/React.createElement("img", {
    src: "intro/invora-mot.png",
    style: {
      width: '100%',
      height: '100%',
      display: 'block',
      filter: wBlur > 0.05 ? `blur(${wBlur.toFixed(2)}px)` : 'none'
    }
  })), /*#__PURE__*/React.createElement("img", {
    src: "intro/invora-mot.png",
    style: {
      position: 'absolute',
      inset: 0,
      width: '100%',
      height: '100%',
      filter: 'brightness(1.75) saturate(0.85)',
      clipPath: band(sheen),
      opacity: T > CUES.Hold + 0.45 && T < CUES.Hold + 1.45 ? 1 : 0
    }
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      left: 100,
      top: WORD.y + WORD.h / 2 - 26,
      width: 880,
      height: 2,
      background: `linear-gradient(90deg, transparent, ${COPPER}, transparent)`,
      transform: `scaleX(${bar})`,
      opacity: 1 - barOut
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      left: 540 - SLOG.w / 2,
      top: SLOG.y - 20,
      width: SLOG.w,
      height: 40,
      opacity: slog,
      clipPath: `inset(0 ${slogWipe / 2}% 0 ${slogWipe / 2}%)`
    }
  }, /*#__PURE__*/React.createElement("img", {
    src: "intro/invora-slogan.png",
    style: {
      width: '100%',
      height: '100%',
      display: 'block'
    }
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      left: 540 - SLOG.w / 2 - 24 - 90,
      top: SLOG.y - 1,
      width: 90,
      height: 2,
      background: `linear-gradient(90deg, transparent, ${COPPER})`,
      transformOrigin: '100% 50%',
      transform: `scaleX(${lines})`
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      left: 540 + SLOG.w / 2 + 24,
      top: SLOG.y - 1,
      width: 90,
      height: 2,
      background: `linear-gradient(90deg, ${COPPER}, transparent)`,
      transformOrigin: '0% 50%',
      transform: `scaleX(${lines})`
    }
  }));
}
function Piece({
  t
}) {
  const {
    T,
    CUES,
    authoredTotal
  } = useComposition();
  const {
    symY,
    eye
  } = useLayout(T);
  const push = MOTION.pull(1, 1.25, CUES.Converge, CUES.Reveal)(T);
  const pull = MOTION.draw(0, 1, CUES.Reveal, CUES.Name + 0.6)(T);
  const cam = (push * (1 - pull) + pull) * (1 + 0.03 * MOTION.enter(0, 1, CUES.Name + 0.6, authoredTotal)(T));
  const oMix = MOTION.draw(0, 1, CUES.Reveal + 0.6, CUES.Name + 0.6)(T);
  const ox = eye.x + (540 - eye.x) * oMix,
    oy = eye.y + (symY - eye.y) * oMix;
  const tilt = MOTION.draw(-3, 0, 0, CUES.Reveal + 1)(T);
  const endFade = t.endFade ? MOTION.enter(0, 1, authoredTotal - 0.55, authoredTotal)(T) : 0;
  const rootRef = React.useRef(null);
  React.useEffect(() => {
    if (rootRef.current) rootRef.current.setAttribute('data-screen-label', `t=${Math.floor(T)}s`);
  }, [Math.floor(T)]);
  return /*#__PURE__*/React.createElement("div", {
    ref: rootRef,
    style: {
      position: 'absolute',
      inset: 0,
      background: BG,
      overflow: 'hidden'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      inset: 0,
      background: `radial-gradient(ellipse 75% 45% at 50% ${symY / H * 100}%, #171c27 0%, ${BG} 70%)`
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      inset: 0,
      transformOrigin: `${ox}px ${oy}px`,
      transform: `scale(${cam}) rotate(${tilt}deg)`
    }
  }, t.portal && /*#__PURE__*/React.createElement(Tunnel, {
    T: T
  }), /*#__PURE__*/React.createElement(Halo, {
    T: T
  }), /*#__PURE__*/React.createElement(Symbol, {
    T: T
  }), /*#__PURE__*/React.createElement(Core, {
    T: T
  }), /*#__PURE__*/React.createElement(Burst, {
    T: T
  }), /*#__PURE__*/React.createElement(Name, {
    T: T
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      inset: 0,
      background: BG,
      opacity: endFade,
      pointerEvents: 'none'
    }
  }));
}
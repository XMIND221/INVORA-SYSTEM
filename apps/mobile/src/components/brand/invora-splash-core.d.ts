export type SplashCore = {
  W: number;
  H: number;
  DURATION: number;
  COLORS: { bg: string; ink: string; violet: string; axisLight: string };
  DOT_COUNT: number;
  FINDER_PATH: string;
  WORDMARK: { viewBox: string; strokes: string; o: string };
  SLOGAN: string;
  LAYOUT: {
    wordmark: { x: number; y: number; w: number; h: number };
    slogan: { x: number; y: number; size: number };
  };
  frame: (t: number) => SplashFrame;
};

export type SplashFrame = {
  cam: number;
  sym: { x: number; y: number; s: number };
  bar: { x: number; y: number; len: number; thick: number; rot: number; glow: number };
  frameRing: { r: number; o: number; dash: number };
  scan: { y: number; trail: number };
  dots: Array<{ x: number; y: number; r: number; o: number; h: number }>;
  finders: Array<{ x: number; y: number; s: number; o: number }>;
  ring: { o: number; d: string };
  beam: { o: number; w: number };
  pulse: { r: number; o: number; w: number };
  ripples: Array<{ r: number; o: number; w: number }>;
  orbit: { rot: number; o: number };
  glow: number;
  wordmark: { o: number; clipX: number; clipW: number; dy: number };
  slogan: { o: number; ls: number };
};

declare const core: SplashCore;
export default core;

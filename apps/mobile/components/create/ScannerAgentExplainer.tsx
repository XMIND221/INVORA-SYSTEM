import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Defs, Line, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { InvoraIon } from '@/components/invora/IconSymbol';
import { fonts, spacing } from '@/constants/theme';

const INK = '#0B0C11';
const PANEL = '#17151F';
const AGENT = '#B9A6F5';
const GUEST = '#F6F3EC';
const OK = '#5FD38D';
const WA = '#25D366';
const LOOP_MS = 14000;
const SCENE_W = 300;
const SCENE_H = 196;
const GROUND_Y = 172;

/** Découpage du cycle (0 → 1). */
const P = {
  numberEnd: 0.17,
  codeEnd: 0.36,
  appEnd: 0.53,
} as const;

const STEPS = [
  { n: '1', title: 'Enregistrez son numéro', txt: 'Le numéro de téléphone de votre agent scanner.' },
  { n: '2', title: 'Un code INVORA unique est généré', txt: 'INV-SEC-XXXX-XXXX, envoyé en gras sur son WhatsApp.' },
  { n: '3', title: 'Il entre le code dans l’app', txt: 'Il télécharge INVORA, ouvre Scanner, sans inscription : seule l’interface scan s’ouvre.' },
];

function phaseOf(v: number): number {
  if (v < P.numberEnd) return 0;
  if (v < P.codeEnd) return 1;
  if (v < P.appEnd) return 2;
  return 3;
}

type StrokeProps = { stroke: string; strokeWidth: number; strokeOpacity?: number };

function FigureStrokes({ s }: { s: StrokeProps }) {
  return (
    <Svg width={80} height={130} viewBox="0 0 80 130" style={StyleSheet.absoluteFill}>
      <Circle cx={30} cy={16} r={11} {...s} fill="none" />
      <Rect x={18} y={32} width={24} height={52} rx={9} {...s} fill="none" />
      <Line x1={24} y1={84} x2={24} y2={126} {...s} strokeLinecap="round" />
      <Line x1={36} y1={84} x2={36} y2={126} {...s} strokeLinecap="round" />
      <Path d="M42 44 L56 52 L62 40" {...s} fill="none" strokeLinecap="round" />
      <Rect x={58} y={22} width={14} height={22} rx={3} {...s} fill="none" transform="rotate(14 65 33)" />
    </Svg>
  );
}

/** Silhouette néon (halo + trait net), téléphone tendu vers la droite (ou la gauche si mirrored). */
function Figure({ color, mirrored, badge, qr }: { color: string; mirrored?: boolean; badge?: boolean; qr?: boolean }) {
  return (
    <View style={{ width: 80, height: 130, transform: mirrored ? [{ scaleX: -1 }] : undefined }}>
      <Svg width={80} height={130} viewBox="0 0 80 130" style={StyleSheet.absoluteFill}>
        <Circle cx={30} cy={16} r={11} fill={INK} />
        <Rect x={18} y={32} width={24} height={52} rx={9} fill={INK} />
        <Rect x={58} y={22} width={14} height={22} rx={3} fill={INK} transform="rotate(14 65 33)" />
      </Svg>
      <FigureStrokes s={{ stroke: color, strokeWidth: 7.4, strokeOpacity: 0.16 }} />
      <FigureStrokes s={{ stroke: color, strokeWidth: 2.4 }} />
      <Svg width={80} height={130} viewBox="0 0 80 130" style={StyleSheet.absoluteFill}>
        {badge ? (
          <>
            <Path d="M24 33 L30 52 L36 33" stroke={color} strokeWidth={1.3} fill="none" />
            <Rect x={26} y={52} width={8} height={10} rx={1.5} stroke={color} strokeWidth={1.3} fill={INK} />
          </>
        ) : null}
        {qr ? (
          <>
            <Rect x={61} y={27} width={4} height={4} fill={color} transform="rotate(14 65 33)" />
            <Rect x={66} y={31} width={3} height={3} fill={color} transform="rotate(14 65 33)" />
            <Rect x={61} y={35} width={3} height={4} fill={color} transform="rotate(14 65 33)" />
            <Rect x={66} y={36} width={3} height={3} fill={color} transform="rotate(14 65 33)" />
          </>
        ) : null}
      </Svg>
    </View>
  );
}

function Post({ color }: { color: string }) {
  return (
    <Svg width={12} height={74} viewBox="0 0 12 74">
      <Line x1={6} y1={3} x2={6} y2={71} stroke={color} strokeWidth={8} strokeOpacity={0.15} strokeLinecap="round" />
      <Line x1={6} y1={3} x2={6} y2={71} stroke={color} strokeWidth={2.6} strokeLinecap="round" />
    </Svg>
  );
}

function Backdrop() {
  return (
    <Svg width={SCENE_W} height={SCENE_H} style={StyleSheet.absoluteFill}>
      <Defs>
        <LinearGradient id="sae-cone" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={AGENT} stopOpacity={0.16} />
          <Stop offset="1" stopColor={AGENT} stopOpacity={0} />
        </LinearGradient>
        <LinearGradient id="sae-floor" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={AGENT} stopOpacity={0.12} />
          <Stop offset="1" stopColor={AGENT} stopOpacity={0} />
        </LinearGradient>
      </Defs>
      <Path d={`M130 0 L170 0 L215 ${GROUND_Y} L85 ${GROUND_Y} Z`} fill="url(#sae-cone)" />
      <Rect x={0} y={GROUND_Y} width={SCENE_W} height={SCENE_H - GROUND_Y} fill="url(#sae-floor)" />
      <Line x1={0} y1={GROUND_Y} x2={SCENE_W} y2={GROUND_Y} stroke={AGENT} strokeOpacity={0.35} strokeWidth={1} />
      {[-120, -60, 0, 60, 120].map((dx) => (
        <Line
          key={dx}
          x1={150 + dx * 0.25}
          y1={GROUND_Y}
          x2={150 + dx * 1.6}
          y2={SCENE_H}
          stroke={AGENT}
          strokeOpacity={0.12}
          strokeWidth={1}
        />
      ))}
    </Svg>
  );
}

/** Code officiel INVORA « INV-SEC-XXXX-XXXX » : les 8 caractères apparaissent un à un. */
function CodeBoxes({ t, from, to }: { t: Animated.Value; from: number; to: number }) {
  const step = (to - from) / 8;
  const cell = (i: number) => {
    const on = t.interpolate({
      inputRange: [0, from + step * i, from + step * (i + 0.6), 1],
      outputRange: [0, 0, 1, 1],
      extrapolate: 'clamp',
    });
    return (
      <View key={i} style={styles.codeBox}>
        <Animated.View style={[styles.codeDot, { opacity: on, transform: [{ scale: on }] }]} />
      </View>
    );
  };
  return (
    <View style={{ alignItems: 'center', gap: 4 }}>
      <Text style={styles.codePrefix}>INV-SEC</Text>
      <View style={styles.codeRow}>
        {[0, 1, 2, 3].map(cell)}
        <Text style={styles.codeDash}>-</Text>
        {[4, 5, 6, 7].map(cell)}
      </View>
    </View>
  );
}

/**
 * Explication animée du rôle d'agent scanner (étape Accès), en boucle :
 * 1. numéro enregistré · 2. code généré + envoi WhatsApp · 3. l'agent entre le code → interface scan,
 * puis le jour J : l'invité présente sa carte, « Accès validé », il passe.
 */
export function ScannerAgentExplainer() {
  const t = useRef(new Animated.Value(0)).current;
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    let alive = true;
    let anim: Animated.CompositeAnimation | null = null;
    const id = t.addListener(({ value }) => setPhase(phaseOf(value)));
    // Boucle infinie relancée à chaque fin de cycle (fiable sur iOS, Android et web).
    const run = () => {
      if (!alive) return;
      t.setValue(0);
      anim = Animated.timing(t, { toValue: 1, duration: LOOP_MS, easing: Easing.linear, useNativeDriver: false });
      anim.start(() => run());
    };
    run();
    return () => {
      alive = false;
      anim?.stop();
      t.removeListener(id);
    };
  }, [t]);

  const range = (input: number[], output: number[]) =>
    t.interpolate({ inputRange: input, outputRange: output, extrapolate: 'clamp' });

  // ── Calques par phase ───────────────────────────────
  const layerSetup = range([0, 0.02, P.codeEnd - 0.02, P.codeEnd], [0, 1, 1, 0]);
  const layerApp = range([P.codeEnd - 0.01, P.codeEnd + 0.02, P.appEnd - 0.02, P.appEnd], [0, 1, 1, 0]);
  const layerDoor = range([P.appEnd - 0.01, P.appEnd + 0.02, 0.97, 1], [0, 1, 1, 0]);

  // 1 : saisie du numéro
  const typed = range([0.02, 0.12], [0, 70]);
  const caret = range([0, 0.04, 0.06, 0.08, 0.1, 0.12, 0.14], [1, 0, 1, 0, 1, 0, 1]);
  const genPress = range([0.135, 0.15, 0.165], [1, 0.9, 1]);
  const numberView = range([P.numberEnd - 0.01, P.numberEnd + 0.01], [1, 0]);
  const codeView = range([P.numberEnd - 0.01, P.numberEnd + 0.01], [0, 1]);

  // 2 : code + envoi WhatsApp vers l'agent
  const waX = range([0.27, 0.33], [0, 116]);
  const waY = range([0.27, 0.3, 0.33], [0, -50, -48]);
  const waOpacity = range([0.26, 0.27, 0.33, 0.345], [0, 1, 1, 0]);
  const agentPing = range([0.33, 0.34, 0.36], [0, 1, 0]);
  const agentPingScale = range([0.33, 0.36], [0.6, 1.8]);
  const agentDim = range([0, 0.32, 0.335], [0.45, 0.45, 1]);

  // 3 : l'agent entre le code → interface scan
  const enterView = range([0.44, 0.45], [1, 0]);
  const scanView = range([0.44, 0.45], [0, 1]);
  const scanLine = range([0.45, 0.475, 0.5, 0.525], [0, 62, 0, 62]);
  const unlock = range([0.42, 0.43, 0.445], [0, 1, 0]);

  // 4 : le jour J à l'entrée
  const guestX = range([P.appEnd, 0.64, 0.82, 0.95], [260, 168, 168, 96]);
  const guestBob = range(
    [0.53, 0.56, 0.59, 0.62, 0.64, 0.82, 0.85, 0.88, 0.91, 0.95],
    [0, -3, 0, -3, 0, 0, -3, 0, -3, 0],
  );
  const guestOpacity = range([P.appEnd, 0.57, 0.86, 0.95], [0, 1, 1, 0]);
  const beam = range([0.66, 0.68, 0.7, 0.72], [0, 1, 0.6, 0]);
  const qrGlow = range([0.64, 0.66, 0.72], [0, 1, 0]);
  const validated = range([0.71, 0.73, 0.9, 0.93], [0, 1, 1, 0]);
  const badgeScale = range([0.71, 0.735, 0.75], [0.5, 1.15, 1]);
  const ringScale = range([0.72, 0.8], [1, 2.4]);
  const ringOpacity = range([0.72, 0.8], [0.7, 0]);
  const laser = range([0.55, 0.6, 0.72, 0.74, 0.92, 0.96], [0, 1, 1, 0, 0, 1]);
  const laserOk = range([0.71, 0.73, 0.77], [0, 1, 0]);
  const queueX = range([0.6, 0.9, 1], [300, 238, 238]);

  return (
    <View style={styles.card}>
      <View style={styles.sceneWrap}>
        <View style={styles.scene}>
          <Backdrop />

          {/* 1 & 2 : téléphone de l'organisateur */}
          <Animated.View style={[StyleSheet.absoluteFill, { opacity: layerSetup }]}>
            <View style={[styles.phone, { left: 26, top: 14 }]}>
              <Text style={styles.phoneKicker}>AGENT SCANNER</Text>
              <Animated.View style={[styles.phoneBlock, { opacity: numberView }]}>
                <Text style={styles.phoneLabel}>Téléphone</Text>
                <View style={styles.field}>
                  <Text style={styles.fieldPrefix}>+221</Text>
                  <Animated.View style={{ width: typed, overflow: 'hidden' }}>
                    <Text style={styles.fieldDigits} numberOfLines={1}>
                      •• ••• •• ••
                    </Text>
                  </Animated.View>
                  <Animated.View style={[styles.caret, { opacity: caret }]} />
                </View>
                <Animated.View style={[styles.genBtn, { transform: [{ scale: genPress }] }]}>
                  <Text style={styles.genBtnTxt}>Générer le code</Text>
                </Animated.View>
              </Animated.View>
              <Animated.View style={[styles.phoneBlock, styles.phoneBlockAbs, { opacity: codeView }]}>
                <Text style={styles.phoneLabel}>Code de l’agent</Text>
                <CodeBoxes t={t} from={P.numberEnd + 0.01} to={0.25} />
                <View style={styles.waBtn}>
                  <InvoraIon name="logo-whatsapp" size={12} color={INK} />
                  <Text style={styles.waBtnTxt}>Partager</Text>
                </View>
              </Animated.View>
            </View>

            <Animated.View
              style={[styles.waBubble, { opacity: waOpacity, transform: [{ translateX: waX }, { translateY: waY }] }]}
            >
              <InvoraIon name="logo-whatsapp" size={16} color={INK} />
            </Animated.View>

            <Animated.View style={[styles.setupAgent, { opacity: agentDim }]}>
              <Figure color={AGENT} badge />
              <Animated.View style={[styles.agentPing, { opacity: agentPing, transform: [{ scale: agentPingScale }] }]} />
            </Animated.View>
          </Animated.View>

          {/* 3 : l'app de l'agent */}
          <Animated.View style={[StyleSheet.absoluteFill, { opacity: layerApp }]}>
            <View style={[styles.phone, styles.phoneCenter]}>
              <Text style={styles.phoneKicker}>JOUR J · SÉCURITÉ</Text>
              <Animated.View style={[styles.phoneBlock, { opacity: enterView }]}>
                <Text style={styles.phoneLabel}>Entrez le code reçu</Text>
                <CodeBoxes t={t} from={P.codeEnd + 0.01} to={0.41} />
                <View style={styles.noSignup}>
                  <InvoraIon name="checkmark-circle" size={11} color={OK} />
                  <Text style={styles.noSignupTxt}>Sans inscription</Text>
                </View>
              </Animated.View>
              <Animated.View pointerEvents="none" style={[styles.unlock, { opacity: unlock }]} />
              <Animated.View style={[styles.phoneBlock, styles.phoneBlockAbs, { opacity: scanView }]}>
                <View style={styles.viewfinder}>
                  <View style={[styles.corner, styles.cTL]} />
                  <View style={[styles.corner, styles.cTR]} />
                  <View style={[styles.corner, styles.cBL]} />
                  <View style={[styles.corner, styles.cBR]} />
                  <Animated.View style={[styles.scanLine, { transform: [{ translateY: scanLine }] }]} />
                </View>
                <Text style={styles.scanOnly}>Scan uniquement</Text>
              </Animated.View>
            </View>
          </Animated.View>

          {/* 4 : le jour J à l'entrée */}
          <Animated.View style={[StyleSheet.absoluteFill, { opacity: layerDoor }]}>
            <Animated.View style={[styles.queue, { transform: [{ translateX: queueX }, { scale: 0.86 }] }]}>
              <Figure color={GUEST} mirrored />
            </Animated.View>

            <View style={styles.doorAgent}>
              <Figure color={AGENT} badge />
            </View>

            <View style={[styles.post, { left: 134 }]}>
              <Post color="rgba(246,243,236,0.55)" />
            </View>
            <View style={[styles.post, { left: 184 }]}>
              <Post color="rgba(246,243,236,0.55)" />
            </View>
            <Animated.View style={[styles.laser, { opacity: laser }]} />
            <Animated.View style={[styles.laser, styles.laserOk, { opacity: laserOk }]} />
            <Animated.View style={[styles.post, { left: 134, opacity: validated }]}>
              <Post color={OK} />
            </Animated.View>
            <Animated.View style={[styles.post, { left: 184, opacity: validated }]}>
              <Post color={OK} />
            </Animated.View>

            <Animated.View style={[styles.beam, { opacity: beam }]} />

            <Animated.View
              style={[styles.guest, { opacity: guestOpacity, transform: [{ translateX: guestX }, { translateY: guestBob }] }]}
            >
              <Figure color={GUEST} mirrored qr />
              <Animated.View style={[styles.qrGlow, { opacity: qrGlow }]} />
            </Animated.View>

            <Animated.View style={[styles.validated, { opacity: validated }]}>
              <View style={styles.checkWrap}>
                <Animated.View style={[styles.ring, { opacity: ringOpacity, transform: [{ scale: ringScale }] }]} />
                <Animated.View style={[styles.check, { transform: [{ scale: badgeScale }] }]}>
                  <InvoraIon name="checkmark" size={14} color={INK} />
                </Animated.View>
              </View>
              <Text style={styles.validatedTxt}>ACCÈS VALIDÉ</Text>
            </Animated.View>
          </Animated.View>
        </View>
      </View>

      <Text style={styles.kicker}>COMMENT ÇA MARCHE</Text>
      <View style={styles.steps}>
        {STEPS.map((s, i) => {
          const active = phase === i;
          const done = phase > i;
          return (
            <View key={s.n} style={[styles.step, active && styles.stepActive]}>
              <View style={[styles.stepNum, (active || done) && styles.stepNumOn]}>
                {done ? (
                  <InvoraIon name="checkmark" size={12} color={INK} />
                ) : (
                  <Text style={[styles.stepNumTxt, active && styles.stepNumTxtOn]}>{s.n}</Text>
                )}
              </View>
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text style={[styles.stepTitle, !active && !done && styles.stepDim]}>{s.title}</Text>
                <Text style={styles.stepTxt}>{s.txt}</Text>
              </View>
            </View>
          );
        })}
        <View style={styles.dayLine}>
          <InvoraIon name="scan-outline" size={13} color={phase === 3 ? OK : 'rgba(246,243,236,0.45)'} />
          <Text style={[styles.dayTxt, phase === 3 && styles.dayTxtOn]}>
            Le jour J : chaque entrée vérifiée en une seconde.
          </Text>
        </View>
      </View>
    </View>
  );
}

const C = 12;
const styles = StyleSheet.create({
  card: { borderRadius: 20, backgroundColor: INK, paddingBottom: spacing.md, overflow: 'hidden' },
  sceneWrap: { alignItems: 'center', paddingTop: 8 },
  scene: { width: SCENE_W, height: SCENE_H, overflow: 'hidden' },

  phone: {
    position: 'absolute',
    width: 128,
    height: 152,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: 'rgba(185,166,245,0.55)',
    backgroundColor: PANEL,
    paddingHorizontal: 10,
    paddingTop: 12,
    overflow: 'hidden',
  },
  phoneCenter: { left: (SCENE_W - 128) / 2, top: 12 },
  phoneKicker: { fontFamily: fonts.mono, fontSize: 7.5, letterSpacing: 1.2, color: AGENT, textAlign: 'center' },
  phoneBlock: { marginTop: 12, gap: 9, alignItems: 'center' },
  phoneBlockAbs: { position: 'absolute', left: 10, right: 10, top: 24 },
  phoneLabel: { fontFamily: fonts.sansSemiBold, fontSize: 10, color: GUEST },
  field: {
    width: '100%',
    height: 26,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(246,243,236,0.22)',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 6,
    gap: 4,
  },
  fieldPrefix: { fontFamily: fonts.sansSemiBold, fontSize: 10, color: 'rgba(246,243,236,0.6)' },
  fieldDigits: { fontFamily: fonts.sansBold, fontSize: 10, color: GUEST, width: 70 },
  caret: { width: 1.5, height: 12, backgroundColor: AGENT },
  genBtn: { marginTop: 4, paddingHorizontal: 12, paddingVertical: 7, borderRadius: 999, backgroundColor: AGENT },
  genBtnTxt: { fontFamily: fonts.sansBold, fontSize: 9.5, color: INK },
  codeRow: { flexDirection: 'row', gap: 3, alignItems: 'center' },
  codePrefix: { fontFamily: fonts.monoSemiBold, fontSize: 9, letterSpacing: 1, color: AGENT },
  codeDash: { fontFamily: fonts.sansBold, fontSize: 10, color: 'rgba(246,243,236,0.5)' },
  codeBox: {
    width: 11,
    height: 16,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: 'rgba(185,166,245,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  codeDot: { width: 4, height: 4, borderRadius: 3, backgroundColor: GUEST },
  waBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: WA,
  },
  waBtnTxt: { fontFamily: fonts.sansBold, fontSize: 9.5, color: INK },
  waBubble: {
    position: 'absolute',
    left: 120,
    top: 118,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: WA,
    alignItems: 'center',
    justifyContent: 'center',
  },
  setupAgent: { position: 'absolute', left: 196, top: GROUND_Y - 130 },
  agentPing: {
    position: 'absolute',
    left: 50,
    top: 18,
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 2,
    borderColor: WA,
  },

  noSignup: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  noSignupTxt: { fontFamily: fonts.sansSemiBold, fontSize: 9, color: OK },
  unlock: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, backgroundColor: 'rgba(95,211,141,0.2)' },
  viewfinder: { width: 74, height: 74, marginTop: 2 },
  corner: { position: 'absolute', width: C, height: C, borderColor: OK },
  cTL: { left: 0, top: 0, borderLeftWidth: 2, borderTopWidth: 2, borderTopLeftRadius: 4 },
  cTR: { right: 0, top: 0, borderRightWidth: 2, borderTopWidth: 2, borderTopRightRadius: 4 },
  cBL: { left: 0, bottom: 0, borderLeftWidth: 2, borderBottomWidth: 2, borderBottomLeftRadius: 4 },
  cBR: { right: 0, bottom: 0, borderRightWidth: 2, borderBottomWidth: 2, borderBottomRightRadius: 4 },
  scanLine: { position: 'absolute', left: 6, right: 6, top: 5, height: 2, borderRadius: 1, backgroundColor: OK },
  scanOnly: { fontFamily: fonts.sansSemiBold, fontSize: 9.5, color: GUEST },

  queue: { position: 'absolute', left: 0, top: GROUND_Y - 130, opacity: 0.28 },
  doorAgent: { position: 'absolute', left: 52, top: GROUND_Y - 130 },
  post: { position: 'absolute', top: GROUND_Y - 74 },
  laser: {
    position: 'absolute',
    left: 140,
    width: 50,
    top: GROUND_Y - 40,
    height: 2,
    borderRadius: 1,
    backgroundColor: '#F2738A',
  },
  laserOk: { backgroundColor: OK },
  beam: {
    position: 'absolute',
    left: 124,
    top: GROUND_Y - 100,
    width: 60,
    height: 3,
    borderRadius: 2,
    backgroundColor: AGENT,
  },
  guest: { position: 'absolute', left: 0, top: GROUND_Y - 130 },
  qrGlow: {
    position: 'absolute',
    left: 6,
    top: 18,
    width: 20,
    height: 28,
    borderRadius: 6,
    backgroundColor: 'rgba(246,243,236,0.35)',
  },
  validated: { position: 'absolute', top: 4, left: 0, right: 0, alignItems: 'center', gap: 4 },
  checkWrap: { width: 24, height: 24, alignItems: 'center', justifyContent: 'center' },
  ring: { position: 'absolute', width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: OK },
  check: { width: 24, height: 24, borderRadius: 12, backgroundColor: OK, alignItems: 'center', justifyContent: 'center' },
  validatedTxt: { fontFamily: fonts.sansBold, fontSize: 10, letterSpacing: 1.6, color: OK },

  kicker: {
    fontFamily: fonts.mono,
    fontSize: 10,
    letterSpacing: 1.6,
    color: AGENT,
    paddingHorizontal: spacing.md,
    marginTop: 8,
    marginBottom: 8,
  },
  steps: { paddingHorizontal: spacing.sm, gap: 4 },
  step: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, padding: 8, borderRadius: 12 },
  stepActive: { backgroundColor: 'rgba(185,166,245,0.12)' },
  stepNum: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(185,166,245,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNumOn: { backgroundColor: AGENT, borderColor: AGENT },
  stepNumTxt: { fontFamily: fonts.sansBold, fontSize: 12, color: AGENT },
  stepNumTxtOn: { color: INK },
  stepTitle: { fontFamily: fonts.sansSemiBold, fontSize: 14, color: GUEST },
  stepDim: { color: 'rgba(246,243,236,0.72)' },
  stepTxt: { fontFamily: fonts.sans, fontSize: 12.5, lineHeight: 17, color: 'rgba(246,243,236,0.62)', marginTop: 2 },
  dayLine: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 8, paddingTop: 6 },
  dayTxt: { fontFamily: fonts.sansMedium, fontSize: 12, color: 'rgba(246,243,236,0.45)', flex: 1 },
  dayTxtOn: { color: OK },
});

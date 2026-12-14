import { usePathname, useRouter, useSegments } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { GuidedTourOverlay } from '@/components/tutorial/GuidedTourOverlay';
import { SignupIntentOverlay } from '@/components/tutorial/SignupIntentOverlay';
import { useAuth } from '@/contexts/AuthContext';
import { useInvoraExperience } from '@/contexts/InvoraExperienceContext';
import { waitForTourTarget, type TourRect } from '@/lib/guided-tour-targets';
import { showEstablishmentSurfaces } from '@/lib/invora-v1';
import { parseInviteEntry } from '@/lib/invite-entry';
import {
  GUIDED_TOUR_STEPS,
  TUTORIAL_INTRO_STEPS,
  markSignupTutorialSeen,
  resetSignupTutorial,
  shouldShowSignupTutorial,
  subscribeSignupTutorialReplay,
  type GuidedTourStep,
  type SignupIntentId,
} from '@/lib/signup-tutorial';

function canRunOnRoute(segments: string[]): boolean {
  return !segments.includes('create');
}

function isOnTourRoute(pathname: string, route: string): boolean {
  const leaf = route.split('/').filter(Boolean).pop();
  if (!leaf) return false;
  return (
    pathname === route ||
    pathname === `/${leaf}` ||
    pathname.endsWith(`/${leaf}`) ||
    pathname.endsWith(`/${leaf}/index`)
  );
}

type Phase = 'intent' | 'intro' | 'tour';

export function SignupTutorialHost() {
  const { user } = useAuth();
  const { experience, ready, setExperience } = useInvoraExperience();
  const router = useRouter();
  const pathname = usePathname();
  const segments = useSegments();
  const [active, setActive] = useState(false);
  const [phase, setPhase] = useState<Phase>('intent');
  const [index, setIndex] = useState(0);
  const [target, setTarget] = useState<TourRect | null>(null);
  const startedForUser = useRef<string | null>(null);
  const pathnameRef = useRef(pathname);
  const experienceRef = useRef(experience);

  pathnameRef.current = pathname;
  experienceRef.current = experience;

  const userId = user?.id;
  const createdAt = user?.created_at;
  const routeOk = canRunOnRoute(segments as string[]);
  const introStep = TUTORIAL_INTRO_STEPS[index] ?? TUTORIAL_INTRO_STEPS[0]!;
  const tourStep = GUIDED_TOUR_STEPS[index] ?? GUIDED_TOUR_STEPS[0]!;
  const overlayStep = phase === 'intro' ? introStep : tourStep;

  const applyStep = useCallback(
    async (next: GuidedTourStep) => {
      try {
        if (next.space && experienceRef.current !== next.space) {
          await setExperience(next.space, { navigate: false });
          await new Promise((r) => setTimeout(r, 400));
        }
        if (next.route && !isOnTourRoute(pathnameRef.current, next.route)) {
          router.replace(next.route as never);
          await new Promise((r) => setTimeout(r, 360));
        }
        const rect = next.target ? await waitForTourTarget(next.target, 16) : null;
        setTarget(rect);
      } catch {
        setTarget(null);
      }
    },
    [router, setExperience],
  );

  const start = useCallback(() => {
    setPhase('intent');
    setIndex(0);
    setTarget(null);
    setActive(true);
  }, []);

  useEffect(() => {
    if (!userId || !ready || !routeOk || active) return;
    if (startedForUser.current === userId) return;
    let cancelled = false;
    const timer = setTimeout(() => {
      void shouldShowSignupTutorial(userId, createdAt).then((show) => {
        if (cancelled || !show) return;
        startedForUser.current = userId;
        start();
      });
    }, 450);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [userId, createdAt, ready, routeOk, active, start]);

  useEffect(() => {
    return subscribeSignupTutorialReplay(() => {
      if (!userId) return;
      void resetSignupTutorial(userId).then(() => {
        startedForUser.current = userId;
        start();
      });
    });
  }, [userId, start]);

  async function finish() {
    if (userId) await markSignupTutorialSeen(userId);
    startedForUser.current = userId ?? null;
    setActive(false);
    setTarget(null);
    setPhase('intent');
    setIndex(0);
  }

  async function goIntro() {
    setPhase('intro');
    setIndex(0);
    setTarget(null);
  }

  async function onIntentResolved(intent: SignupIntentId, href?: string) {
    if (intent === 'explorer') {
      if (!showEstablishmentSurfaces()) {
        await setExperience('organisateur', { navigate: false });
        router.replace('/(tabs)/accueil' as never);
      } else {
        await setExperience('visiteur', { navigate: false });
        router.replace('/(tabs)/explorer' as never);
      }
    } else if (intent === 'organiser') {
      await setExperience('organisateur', { navigate: false });
      router.replace('/(tabs)/accueil' as never);
    } else if (intent === 'invitation' && href) {
      const entry = parseInviteEntry(href);
      if (entry.kind === 'visitor_venue' && !showEstablishmentSurfaces()) return;
      if (entry.kind === 'visitor_venue') {
        await setExperience('visiteur', { navigate: false });
      }
      router.replace(href as never);
    }
    await goIntro();
  }

  async function onNext() {
    if (phase === 'intent') return;
    if (phase === 'intro') {
      if (index >= TUTORIAL_INTRO_STEPS.length - 1) {
        setPhase('tour');
        setIndex(0);
        setTarget(null);
        void applyStep(GUIDED_TOUR_STEPS[0]!);
        return;
      }
      setIndex(index + 1);
      return;
    }

    if (index >= GUIDED_TOUR_STEPS.length - 1) {
      await finish();
      return;
    }
    const nextIndex = index + 1;
    setIndex(nextIndex);
    await applyStep(GUIDED_TOUR_STEPS[nextIndex]!);
  }

  if (!active) return null;

  if (phase === 'intent') {
    return <SignupIntentOverlay visible={active} onResolved={(intent, href) => void onIntentResolved(intent, href)} />;
  }

  return (
    <GuidedTourOverlay
      visible={active}
      step={overlayStep}
      index={index}
      total={phase === 'intro' ? TUTORIAL_INTRO_STEPS.length : GUIDED_TOUR_STEPS.length}
      target={phase === 'tour' ? target : null}
      canSkip={phase === 'tour'}
      onNext={() => void onNext()}
      onSkip={() => void finish()}
    />
  );
}

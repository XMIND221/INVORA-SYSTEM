import { createContext, useContext, type PropsWithChildren } from 'react';
import { STUDIO_TUNE_DEFAULT, type StudioTune } from '@/lib/studio/studio-tune';

type KitLayoutContextValue = {
  tune: StudioTune;
  sx: number;
  sy: number;
  /** Décalage vertical quand typo agrandie — évite chevauchements */
  layoutPushY: number;
};

const KitLayoutContext = createContext<KitLayoutContextValue>({
  tune: STUDIO_TUNE_DEFAULT,
  sx: 1,
  sy: 1,
  layoutPushY: 0,
});

export function KitLayoutProvider({
  tune,
  sx = 1,
  sy = 1,
  children,
}: PropsWithChildren<{ tune?: StudioTune; sx?: number; sy?: number }>) {
  const effectiveTune = tune ?? STUDIO_TUNE_DEFAULT;
  const layoutPushY = Math.max(
    0,
    ((effectiveTune.textScale - 1) * 44 + (effectiveTune.metaScale - 1) * 14) * sy,
  );
  return (
    <KitLayoutContext.Provider value={{ tune: effectiveTune, sx, sy, layoutPushY }}>
      {children}
    </KitLayoutContext.Provider>
  );
}

/** @deprecated use useKitLayout */
export function KitTuneProvider({
  tune,
  children,
}: PropsWithChildren<{ tune?: StudioTune }>) {
  return <KitLayoutProvider tune={tune}>{children}</KitLayoutProvider>;
}

export function useKitLayout(): KitLayoutContextValue {
  return useContext(KitLayoutContext);
}

export function useKitTune(): StudioTune {
  return useKitLayout().tune;
}

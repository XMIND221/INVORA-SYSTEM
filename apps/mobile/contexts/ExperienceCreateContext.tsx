import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  clearCreateDraft,
  loadCreateDraft,
  saveCreateDraft,
} from '@/services/create-draft-storage.service';
import { INVORA_V1, defaultCreateUniverse } from '@/lib/invora-v1';
import { EMPTY_EXPERIENCE_DRAFT, type ExperienceCreateDraft } from '@/types/experience-create';

type ExperienceCreateContextValue = {
  draft: ExperienceCreateDraft;
  expressMode: boolean;
  draftSavedAt: number | null;
  updateDraft: (patch: Partial<ExperienceCreateDraft>) => void;
  /** Écrit le brouillon tout de suite (avant navigation étape 6). */
  commitDraft: (patch: Partial<ExperienceCreateDraft>) => Promise<ExperienceCreateDraft>;
  /** Lecture sync du brouillon (évite une course React avant l’étape Aperçu). */
  getDraft: () => ExperienceCreateDraft;
  resetDraft: () => void;
  setExpressMode: (value: boolean) => void;
};

const ExperienceCreateContext = createContext<ExperienceCreateContextValue | null>(null);

const AUTOSAVE_MS = 800;

export function ExperienceCreateProvider({ children }: { children: ReactNode }) {
  const [draft, setDraft] = useState<ExperienceCreateDraft>(EMPTY_EXPERIENCE_DRAFT);
  const [expressMode, setExpressMode] = useState(true);
  const [draftSavedAt, setDraftSavedAt] = useState<number | null>(null);
  const hydratedRef = useRef(false);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const draftRef = useRef(draft);
  draftRef.current = draft;

  useEffect(() => {
    let active = true;
    void loadCreateDraft().then((stored) => {
      if (!active || !stored || hydratedRef.current) return;
      hydratedRef.current = true;
      setDraft(
        INVORA_V1.inviterOnly ? { ...stored, universe: defaultCreateUniverse() } : stored,
      );
    });
    return () => {
      active = false;
    };
  }, []);

  const persistDraft = useCallback((next: ExperienceCreateDraft) => {
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(() => {
      void saveCreateDraft(next).then(() => setDraftSavedAt(Date.now()));
    }, AUTOSAVE_MS);
  }, []);

  const updateDraft = useCallback(
    (patch: Partial<ExperienceCreateDraft>) => {
      setDraft((prev) => {
        const next = { ...prev, ...patch };
        draftRef.current = next;
        persistDraft(next);
        return next;
      });
    },
    [persistDraft],
  );

  const commitDraft = useCallback(async (patch: Partial<ExperienceCreateDraft>) => {
    const next = { ...draftRef.current, ...patch };
    draftRef.current = next;
    hydratedRef.current = true;
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    setDraft(next);
    void saveCreateDraft(next).then(() => setDraftSavedAt(Date.now()));
    return next;
  }, []);

  const getDraft = useCallback(() => draftRef.current, []);

  const resetDraft = useCallback(() => {
    hydratedRef.current = true;
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    setDraft({ ...EMPTY_EXPERIENCE_DRAFT, universe: defaultCreateUniverse() });
    setExpressMode(true);
    setDraftSavedAt(null);
    void clearCreateDraft();
  }, []);

  useEffect(
    () => () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    },
    [],
  );

  const value = useMemo(
    () => ({
      draft,
      expressMode,
      draftSavedAt,
      updateDraft,
      commitDraft,
      getDraft,
      resetDraft,
      setExpressMode,
    }),
    [draft, expressMode, draftSavedAt, updateDraft, commitDraft, getDraft, resetDraft],
  );

  return (
    <ExperienceCreateContext.Provider value={value}>{children}</ExperienceCreateContext.Provider>
  );
}

export function useExperienceCreate() {
  const ctx = useContext(ExperienceCreateContext);
  if (!ctx) throw new Error('useExperienceCreate requires ExperienceCreateProvider');
  return ctx;
}

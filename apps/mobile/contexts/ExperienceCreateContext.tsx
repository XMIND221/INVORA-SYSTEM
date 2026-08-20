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
import { EMPTY_EXPERIENCE_DRAFT, type ExperienceCreateDraft } from '@/types/experience-create';

type ExperienceCreateContextValue = {
  draft: ExperienceCreateDraft;
  expressMode: boolean;
  draftSavedAt: number | null;
  updateDraft: (patch: Partial<ExperienceCreateDraft>) => void;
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

  useEffect(() => {
    let active = true;
    void loadCreateDraft().then((stored) => {
      if (!active || !stored || hydratedRef.current) return;
      hydratedRef.current = true;
      setDraft(stored);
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
        persistDraft(next);
        return next;
      });
    },
    [persistDraft],
  );

  const resetDraft = useCallback(() => {
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    setDraft(EMPTY_EXPERIENCE_DRAFT);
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
    () => ({ draft, expressMode, draftSavedAt, updateDraft, resetDraft, setExpressMode }),
    [draft, expressMode, draftSavedAt, updateDraft, resetDraft],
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

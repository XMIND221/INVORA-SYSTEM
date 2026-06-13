import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { EMPTY_EXPERIENCE_DRAFT, type ExperienceCreateDraft } from '@/types/experience-create';

type ExperienceCreateContextValue = {
  draft: ExperienceCreateDraft;
  expressMode: boolean;
  updateDraft: (patch: Partial<ExperienceCreateDraft>) => void;
  resetDraft: () => void;
  setExpressMode: (value: boolean) => void;
};

const ExperienceCreateContext = createContext<ExperienceCreateContextValue | null>(null);

export function ExperienceCreateProvider({ children }: { children: ReactNode }) {
  const [draft, setDraft] = useState<ExperienceCreateDraft>(EMPTY_EXPERIENCE_DRAFT);
  const [expressMode, setExpressMode] = useState(true);

  const updateDraft = useCallback((patch: Partial<ExperienceCreateDraft>) => {
    setDraft((prev) => ({ ...prev, ...patch }));
  }, []);

  const resetDraft = useCallback(() => {
    setDraft(EMPTY_EXPERIENCE_DRAFT);
    setExpressMode(true);
  }, []);

  const value = useMemo(
    () => ({ draft, expressMode, updateDraft, resetDraft, setExpressMode }),
    [draft, expressMode, updateDraft, resetDraft],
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

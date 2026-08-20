import { useKitLayout } from '@/lib/kits/kit-tune-context';

/** Scale titre / corps — kits Lovable entreprise & foire */
export function useKitTemplateFont() {
  const { sy, tune } = useKitLayout();
  return {
    title: (size: number) => size * sy * tune.textScale,
    meta: (size: number) => size * sy * tune.metaScale,
    /** lineHeight proportionnel à la taille déjà scalée */
    lineHeight: (size: number, ratio = 1.04) => size * ratio,
  };
}

import { MobileShell } from '@/components/invora/MobileShell';
import { ScreenHeader } from '@/components/invora/ScreenHeader';
import { FavoritesWorkspace } from '@/components/visitor/FavoritesWorkspace';

export default function FavorisScreen() {
  return (
    <MobileShell
      header={<ScreenHeader back="/(tabs)/compte" eyebrow="Compte" title="Mes favoris" />}
      scroll={false}
    >
      <FavoritesWorkspace />
    </MobileShell>
  );
}

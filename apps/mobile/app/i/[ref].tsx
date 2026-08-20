import { useLocalSearchParams } from 'expo-router';
import { InviteClaimScreen } from '@/screens/invora/invite-claim';
import { ProductErrorScreen } from '@/components/errors/ProductErrorScreen';
import { normalizeClaimRef } from '@/lib/public-claim-url';

/** Deep link /i/:ref — claim invité dans l’app (schéma invora://). */
export default function InviteShortLinkRoute() {
  const { ref, code } = useLocalSearchParams<{ ref: string | string[]; code?: string | string[] }>();
  const raw = Array.isArray(ref) ? ref[0] : ref;
  const eventRef = normalizeClaimRef(raw ?? '');
  const initialSecret = Array.isArray(code) ? code[0] : code;

  if (!eventRef) {
    return (
      <ProductErrorScreen
        code="link_expired"
        onAction={() => undefined}
        onSecondary={() => undefined}
        secondaryLabel=""
      />
    );
  }

  return <InviteClaimScreen eventRef={eventRef} initialSecret={initialSecret} />;
}

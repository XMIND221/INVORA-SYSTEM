import { useRouter } from 'expo-router';
import { useRef } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { CinematicHero } from '@/components/public/landing/CinematicHero';
import { ImmediateAccess } from '@/components/public/landing/ImmediateAccess';
import { LandingStats } from '@/components/public/landing/LandingStats';
import { PremiumHowItWorks } from '@/components/public/landing/PremiumHowItWorks';
import { UniverseGallery } from '@/components/public/landing/UniverseGallery';
import { VisualProof } from '@/components/public/landing/VisualProof';
import { trackPublicAction } from '@/services/public-analytics.service';
import { colors } from '@/constants/theme';

export default function PublicHomeScreen() {
  const router = useRouter();
  const scrollRef = useRef<ScrollView>(null);
  const universeRef = useRef<View>(null);
  const universeY = useRef(0);

  function scrollToUniverse() {
    scrollRef.current?.scrollTo({ y: universeY.current, animated: true });
  }

  return (
    <ScrollView
      ref={scrollRef}
      style={styles.scroll}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
      bounces
    >
      <CinematicHero
        onCommencer={() => {
          void trackPublicAction('commencer');
          router.push('/auth/enter' as never);
        }}
        onExistingAccess={() => {
          void trackPublicAction('existing_access');
          router.push('/public/access' as never);
        }}
      />

      <View
        ref={universeRef}
        onLayout={(e) => {
          universeY.current = e.nativeEvent.layout.y;
        }}
      >
        <UniverseGallery />
      </View>

      <PremiumHowItWorks />

      <ImmediateAccess />

      <VisualProof />

      <LandingStats />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: colors.background },
  content: { flexGrow: 1 },
});

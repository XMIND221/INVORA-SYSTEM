import { Redirect } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { AppLandingScreen } from '@/components/landing/AppLandingScreen';
import { useAuth } from '@/contexts/AuthContext';
import { LoadingState } from '@/components/states/LoadingState';
import { colors,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

export default function Index() {
  useTheme();
  const { session, loading } = useAuth();

  if (loading) {
    return (
      <View style={styles.loader}>
        <LoadingState message="Chargement…" />
      </View>
    );
  }

  if (session) return <Redirect href="/(tabs)/accueil" />;
  return <AppLandingScreen />;
}

const styles = createThemedStyles(() => ({
  loader: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
  },
}));

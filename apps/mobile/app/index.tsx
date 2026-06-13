import { Redirect } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { useAuth } from '@/contexts/AuthContext';
import { LoadingState } from '@/components/states/LoadingState';
import { colors } from '@/constants/theme';

export default function Index() {
  const { session, loading } = useAuth();

  if (loading) {
    return (
      <View style={styles.loader}>
        <LoadingState message="Chargement…" />
      </View>
    );
  }

  if (session) return <Redirect href="/(tabs)/accueil" />;
  return <Redirect href="/public" />;
}

const styles = StyleSheet.create({
  loader: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
  },
});

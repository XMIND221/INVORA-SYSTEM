import { Component, type ErrorInfo, type ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { captureException } from '@/lib/sentry';

type Props = { children: ReactNode; onReset?: () => void };
type State = { hasError: boolean };

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, _info: ErrorInfo) {
    captureException(error);
  }

  private reset = () => {
    this.setState({ hasError: false });
    this.props.onReset?.();
  };

  render() {
    if (this.state.hasError) {
      return (
        <View style={styles.wrap}>
          <Text style={styles.title}>Une erreur est survenue</Text>
          <Text style={styles.body}>Rechargez l'application pour continuer.</Text>
          <PressableClean style={styles.btn} onPress={this.reset} pressedOpacity={0.9}>
            <Text style={styles.btnText}>Réessayer</Text>
          </PressableClean>
        </View>
      );
    }
    return this.props.children;
  }
}

const styles = createThemedStyles(() => ({
  wrap: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.lg,
    backgroundColor: colors.background,
  },
  title: { fontFamily: fonts.sansSemiBold, fontSize: 18, color: colors.foreground },
  body: {
    marginTop: spacing.sm,
    fontFamily: fonts.sans,
    fontSize: 14,
    color: colors.mutedForeground,
    textAlign: 'center',
  },
  btn: {
    marginTop: spacing.lg,
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  btnText: { fontFamily: fonts.sansSemiBold, fontSize: 15, color: colors.primaryForeground },
}));

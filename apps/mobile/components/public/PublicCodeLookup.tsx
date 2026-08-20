import { CameraView, useCameraPermissions } from 'expo-camera';
import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { CtaButton } from '@/components/ux/CtaButton';
import { normalizePassReference } from '@/lib/qr-payload';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  placeholder: string;
  busy?: boolean;
  onSubmit: (code: string) => void;
  showScanner?: boolean;
};

export function PublicCodeLookup({ placeholder, busy, onSubmit, showScanner = true }: Props) {
  useTheme();
  const [code, setCode] = useState('');
  const [scanning, setScanning] = useState(false);
  const [permission, requestPermission] = useCameraPermissions();

  async function openScanner() {
    if (!permission?.granted) {
      const res = await requestPermission();
      if (!res.granted) return;
    }
    setScanning(true);
  }

  return (
    <View style={styles.wrap}>
      <TextInput
        style={styles.input}
        placeholder={placeholder}
        placeholderTextColor={colors.mutedForeground}
        value={code}
        onChangeText={setCode}
        autoCapitalize="none"
        autoCorrect={false}
      />
      <CtaButton
        label={busy ? 'Recherche…' : 'Continuer'}
        onPress={() => onSubmit(code.trim())}
        disabled={busy || !code.trim()}
      />
      {showScanner ? (
        <PressableClean style={styles.scanBtn} onPress={() => void openScanner()} pressedOpacity={0.9}>
          <Text style={styles.scanText}>Scanner un QR</Text>
        </PressableClean>
      ) : null}

      {scanning && permission?.granted ? (
        <View style={styles.cameraWrap}>
          <CameraView
            style={styles.camera}
            facing="back"
            barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
            onBarcodeScanned={({ data }) => {
              setScanning(false);
              const normalized = normalizePassReference(data);
              setCode(normalized);
              onSubmit(normalized);
            }}
          />
          <PressableClean style={styles.closeScan} onPress={() => setScanning(false)} pressedOpacity={0.9}>
            <Text style={styles.closeScanText}>Fermer</Text>
          </PressableClean>
        </View>
      ) : null}
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: { gap: spacing.sm },
  input: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.md,
    fontFamily: fonts.sans,
    fontSize: 16,
    color: colors.foreground,
  },
  scanBtn: {
    alignItems: 'center',
    paddingVertical: spacing.sm,
  },
  scanText: { fontFamily: fonts.sansMedium, fontSize: 14, color: colors.mutedForeground },
  cameraWrap: {
    marginTop: spacing.sm,
    borderRadius: radius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
  },
  camera: { height: 220 },
  closeScan: {
    backgroundColor: colors.card,
    padding: spacing.md,
    alignItems: 'center',
  },
  closeScanText: { fontFamily: fonts.sansMedium, fontSize: 14, color: colors.foreground },
}));

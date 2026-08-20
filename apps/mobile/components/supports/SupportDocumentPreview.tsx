import { useMemo, useState } from 'react';
import { LayoutChangeEvent, StyleSheet, View } from 'react-native';
import { InvoraSupportDocument, type InvoraSupportDocumentProps } from '@/components/invora-card/InvoraSupportDocument';
import { colors, radius,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = InvoraSupportDocumentProps & {
  maxHeight?: number;
};

export function SupportDocumentPreview({ maxHeight = 460, width: masterW, height: masterH, ...doc }: Props) {
  useTheme();
  const [boxW, setBoxW] = useState(0);

  const onLayout = (e: LayoutChangeEvent) => {
    setBoxW(e.nativeEvent.layout.width);
  };

  const size = useMemo(() => {
    if (boxW <= 0) return null;
    const w = masterW ?? 1080;
    const h = masterH ?? Math.round((w * 580) / 340);
    const aspect = w / h;
    let width = boxW;
    let height = width / aspect;
    if (height > maxHeight) {
      height = maxHeight;
      width = height * aspect;
    }
    return { width, height };
  }, [boxW, maxHeight, masterW, masterH]);

  return (
    <View style={styles.shell} onLayout={onLayout}>
      {size ? (
        <View style={[styles.clip, { width: size.width, height: size.height, borderRadius: radius.lg }]}>
          <InvoraSupportDocument {...doc} width={size.width} height={size.height} />
        </View>
      ) : null}
    </View>
  );
}

const styles = createThemedStyles(() => ({
  shell: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 160,
    backgroundColor: colors.background,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: 12,
  },
  clip: { overflow: 'hidden' },
}));

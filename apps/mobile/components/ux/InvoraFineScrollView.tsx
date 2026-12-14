import { useState, type ReactNode } from 'react';
import { ScrollView, View, type ScrollViewProps } from 'react-native';
import { colors, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = ScrollViewProps & {
  children: ReactNode;
};

/** ScrollView + rail doré 2 px, visible dès que le contenu dépasse. */
export function InvoraFineScrollView({
  children,
  style,
  onScroll,
  onContentSizeChange,
  onLayout,
  ...rest
}: Props) {
  useTheme();
  const [boxH, setBoxH] = useState(0);
  const [contentH, setContentH] = useState(0);
  const [y, setY] = useState(0);

  const overflow = contentH - boxH;
  const visible = overflow > 12 && boxH > 40;
  const inset = 8;
  const thumbH = visible ? Math.max(28, (boxH / contentH) * (boxH - inset * 2)) : 0;
  const travel = Math.max(0, boxH - inset * 2 - thumbH);
  const thumbY = overflow > 0 ? inset + (Math.min(Math.max(y, 0), overflow) / overflow) * travel : inset;

  return (
    <View
      style={[styles.wrap, style]}
      onLayout={(e) => {
        setBoxH(e.nativeEvent.layout.height);
        onLayout?.(e);
      }}
    >
      <ScrollView
        {...rest}
        style={styles.scroll}
        showsVerticalScrollIndicator={false}
        scrollEventThrottle={16}
        onScroll={(e) => {
          setY(e.nativeEvent.contentOffset.y);
          onScroll?.(e);
        }}
        onContentSizeChange={(w, h) => {
          setContentH(h);
          onContentSizeChange?.(w, h);
        }}
      >
        {children}
      </ScrollView>
      {visible ? (
        <View pointerEvents="none" style={styles.track}>
          <View style={[styles.thumb, { height: thumbH, transform: [{ translateY: thumbY }] }]} />
        </View>
      ) : null}
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: { flex: 1, minHeight: 0 },
  scroll: { flex: 1 },
  track: {
    position: 'absolute',
    right: 3,
    top: 0,
    bottom: 0,
    width: 2,
    borderRadius: 1,
    backgroundColor: 'rgba(157,136,230,0.16)',
  },
  thumb: {
    position: 'absolute',
    left: 0,
    width: 2,
    borderRadius: 1,
    backgroundColor: colors.accentText,
  },
}));

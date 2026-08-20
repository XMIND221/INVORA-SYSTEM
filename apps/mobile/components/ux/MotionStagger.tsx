import { Children, ReactElement, ReactNode, isValidElement } from 'react';
import { View, type ViewStyle } from 'react-native';
import { MotionEnter } from '@/components/ux/MotionEnter';
import type { MotionPreset } from '@/design/motion-system';

type Props = {
  children: ReactNode;
  preset?: MotionPreset;
  intervalMs?: number;
  style?: ViewStyle;
};

/** Stagger d'entrée — delay index × intervalMs par enfant. */
export function MotionStagger({ children, preset, intervalMs = 60, style }: Props) {
  const items = Children.toArray(children).filter(isValidElement) as ReactElement[];

  return (
    <View style={style}>
      {items.map((child, index) => (
        <MotionEnter key={child.key ?? index} preset={preset} delay={index * intervalMs}>
          {child}
        </MotionEnter>
      ))}
    </View>
  );
}

import { useEffect, useRef, type ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';

export type TourRect = { x: number; y: number; width: number; height: number };

const nodes = new Map<string, View>();

export function registerTourTarget(id: string, node: View | null): void {
  if (node) nodes.set(id, node);
  else nodes.delete(id);
}

export function measureTourTarget(id: string): Promise<TourRect | null> {
  return new Promise((resolve) => {
    const node = nodes.get(id);
    if (!node) {
      resolve(null);
      return;
    }

    let done = false;
    const finish = (rect: TourRect | null) => {
      if (done) return;
      done = true;
      resolve(rect);
    };
    const timer = setTimeout(() => finish(null), 250);

    const onMeasure = (x: number, y: number, width: number, height: number) => {
      clearTimeout(timer);
      if (width < 2 || height < 2) {
        finish(null);
        return;
      }
      finish({ x, y, width, height });
    };

    try {
      if (typeof node.measureInWindow === 'function') {
        node.measureInWindow(onMeasure);
        return;
      }
      const maybeMeasure = (node as View & {
        measure?: (
          cb: (x: number, y: number, w: number, h: number, px: number, py: number) => void,
        ) => void;
      }).measure;
      if (typeof maybeMeasure === 'function') {
        maybeMeasure((_x, _y, w, h, pageX, pageY) => onMeasure(pageX, pageY, w, h));
        return;
      }
      clearTimeout(timer);
      finish(null);
    } catch {
      clearTimeout(timer);
      finish(null);
    }
  });
}

export async function waitForTourTarget(id: string, tries = 10): Promise<TourRect | null> {
  for (let i = 0; i < tries; i += 1) {
    const rect = await measureTourTarget(id);
    if (rect) return rect;
    await new Promise((r) => setTimeout(r, 70));
  }
  return null;
}

export function TourTarget({
  id,
  style,
  children,
}: {
  id: string;
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
}) {
  const ref = useRef<React.ComponentRef<typeof View>>(null);

  useEffect(() => {
    registerTourTarget(id, ref.current);
    return () => registerTourTarget(id, null);
  }, [id]);

  return (
    <View
      ref={ref}
      collapsable={false}
      style={style}
      onLayout={() => registerTourTarget(id, ref.current)}
    >
      {children}
    </View>
  );
}

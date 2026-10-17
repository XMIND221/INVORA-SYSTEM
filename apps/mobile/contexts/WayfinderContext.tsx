import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ComponentType,
  type ReactNode,
} from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { colors } from '@/constants/theme';

type WayfinderContextValue = {
  openGoto: () => void;
  closeGoto: () => void;
};

const WayfinderContext = createContext<WayfinderContextValue | null>(null);

type SheetProps = {
  visible: boolean;
  onClose: () => void;
};

type SheetComp = ComponentType<SheetProps>;

let sheetModule: SheetComp | null = null;
let sheetLoad: Promise<SheetComp> | null = null;

function loadGotoSheet(): Promise<SheetComp> {
  if (sheetModule) return Promise.resolve(sheetModule);
  if (!sheetLoad) {
    sheetLoad = import('@/components/wayfinder/InvoraGotoSheet')
      .then((mod) => {
        sheetModule = mod.InvoraGotoSheet;
        return sheetModule;
      })
      .catch((err) => {
        sheetLoad = null;
        throw err;
      });
  }
  return sheetLoad;
}

/** Sheet lazy — ne pas importer InvoraGotoSheet depuis _layout (ExpoAsset). */
function InvoraGotoHost({ visible, onClose }: SheetProps) {
  const [Sheet, setSheet] = useState<SheetComp | null>(() => sheetModule);

  useEffect(() => {
    if (Sheet) return;
    void loadGotoSheet().then((comp) => setSheet(() => comp));
  }, [Sheet]);

  useEffect(() => {
    if (visible && !Sheet) {
      void loadGotoSheet().then((comp) => setSheet(() => comp));
    }
  }, [Sheet, visible]);

  if (!Sheet) {
    if (!visible) return null;
    return (
      <View style={hostStyles.boot} pointerEvents="auto">
        <ActivityIndicator color={colors.accent} />
      </View>
    );
  }
  return <Sheet visible={visible} onClose={onClose} />;
}

export function InvoraWayfinderProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const openGoto = useCallback(() => {
    void loadGotoSheet();
    setOpen(true);
  }, []);
  const closeGoto = useCallback(() => setOpen(false), []);
  const value = useMemo(() => ({ openGoto, closeGoto }), [openGoto, closeGoto]);

  useEffect(() => {
    const t = setTimeout(() => {
      void loadGotoSheet();
    }, 1800);
    return () => clearTimeout(t);
  }, []);

  return (
    <WayfinderContext.Provider value={value}>
      <View style={hostStyles.root}>
        {children}
        <InvoraGotoHost visible={open} onClose={closeGoto} />
      </View>
    </WayfinderContext.Provider>
  );
}

const hostStyles = StyleSheet.create({
  root: { flex: 1 },
  boot: {
    ...StyleSheet.absoluteFill,
    zIndex: 80,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(11,14,19,0.72)',
  },
});

export function useWayfinderGoto() {
  const ctx = useContext(WayfinderContext);
  return ctx;
}

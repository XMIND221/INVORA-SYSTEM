import { StatusBar } from 'expo-status-bar';
import {
  Component,
  createElement,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ErrorInfo,
  type ReactNode,
} from 'react';
import { Animated, Easing, Platform, StyleSheet, View } from 'react-native';
import {
  INVORA_OPENING_BG,
  INVORA_OPENING_DURATION_MS,
  INVORA_OPENING_FADE_MS,
  INVORA_OPENING_MOTION_OVERRIDE,
} from '@/lib/invora-opening';
import { loadInvoraOpeningSource } from '@/lib/load-invora-opening-html';

/**
 * INVORA — opening officiel `<invora-splash>`.
 * Fond plein écran mobile. Logo / INVORA en contain (sans zoom). Fondu vers l’app.
 */
let brandOpeningPlayed = false;
export const hasPlayedBrandOpening = () => brandOpeningPlayed;
export const markBrandOpeningPlayed = () => {
  brandOpeningPlayed = true;
};

export const BRAND_OPENING_VERSION = 'official-splash-uri-play';

const INJECT_BEFORE = `${INVORA_OPENING_MOTION_OVERRIDE};true;`;
const INJECT_DONE = `(function(){var s=document.getElementById('s');if(s){s.addEventListener('invora:done',function(){try{window.ReactNativeWebView.postMessage('done');}catch(e){}});}true;})();`;
const VEIL_COVER_MS = 260;
const SPLASH_HIDE_FALLBACK_MS = 2000;

type Props = {
  onFinished: () => void;
  onReady?: () => void;
};

type GateProps = { children: ReactNode };

class OpeningErrorGate extends Component<GateProps, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError(): { failed: boolean } {
    return { failed: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {}

  render() {
    if (this.state.failed) return <View style={styles.fill} />;
    return this.props.children;
  }
}

class FrozenOpeningWebView extends Component<{
  html: string;
  uri?: string;
  onDone: () => void;
  onLoad?: () => void;
}> {
  private source = this.props.uri
    ? { uri: this.props.uri }
    : { html: this.props.html };
  private onDone = this.props.onDone;
  private onLoad = this.props.onLoad;
  private fileAccessUrl = this.props.uri?.startsWith('file:')
    ? this.props.uri.replace(/\/[^/]*$/, '/')
    : undefined;

  shouldComponentUpdate() {
    return false;
  }

  render() {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { WebView } = require('react-native-webview') as typeof import('react-native-webview');
    return (
      <WebView
        source={this.source}
        originWhitelist={['*']}
        javaScriptEnabled
        domStorageEnabled
        allowFileAccess
        allowFileAccessFromFileURLs
        allowUniversalAccessFromFileURLs
        allowingReadAccessToURL={this.fileAccessUrl}
        mixedContentMode="always"
        injectedJavaScriptBeforeContentLoaded={INJECT_BEFORE}
        injectedJavaScript={INJECT_DONE}
        style={styles.fill}
        containerStyle={styles.fill}
        androidLayerType="software"
        scrollEnabled={false}
        nestedScrollEnabled={false}
        bounces={false}
        scalesPageToFit={false}
        automaticallyAdjustContentInsets={false}
        contentInsetAdjustmentBehavior="never"
        overScrollMode="never"
        showsHorizontalScrollIndicator={false}
        showsVerticalScrollIndicator={false}
        setSupportMultipleWindows={false}
        mediaPlaybackRequiresUserAction={false}
        allowsInlineMediaPlayback
        onLoadEnd={() => this.onLoad?.()}
        onMessage={(event) => {
          const data = String(event.nativeEvent.data ?? '');
          if (data === 'done' || data.includes('invora-opening-done')) this.onDone();
        }}
      />
    );
  }
}

function WebOpeningFrame({
  html,
  uri,
  onLoad,
}: {
  html: string;
  uri?: string;
  onLoad?: () => void;
}) {
  const srcRef = useRef(uri);
  const htmlRef = useRef(html);
  const onLoadRef = useRef(onLoad);
  onLoadRef.current = onLoad;
  return createElement('iframe', {
    title: 'INVORA intro',
    src: srcRef.current || undefined,
    srcDoc: srcRef.current ? undefined : htmlRef.current,
    onLoad: () => onLoadRef.current?.(),
    style: {
      border: 'none',
      width: '100%',
      height: '100%',
      display: 'block',
      backgroundColor: INVORA_OPENING_BG,
    },
  });
}

export function InvoraBrandOpening({ onFinished, onReady }: Props) {
  const finishedRef = useRef(onFinished);
  finishedRef.current = onFinished;
  const readyRef = useRef(onReady);
  readyRef.current = onReady;
  const doneRef = useRef(false);
  const playTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const overlayOpacity = useRef(new Animated.Value(1)).current;
  const veil = useRef(new Animated.Value(0)).current;
  const [html, setHtml] = useState<string | null>(null);
  const [uri, setUri] = useState<string | undefined>(undefined);

  const finish = useCallback(() => {
    if (doneRef.current) return;
    doneRef.current = true;
    brandOpeningPlayed = true;
    if (playTimerRef.current) {
      clearTimeout(playTimerRef.current);
      playTimerRef.current = null;
    }
    Animated.sequence([
      Animated.timing(veil, {
        toValue: 1,
        duration: VEIL_COVER_MS,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
      Animated.timing(overlayOpacity, {
        toValue: 0,
        duration: INVORA_OPENING_FADE_MS,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start(({ finished }) => {
      if (!finished) return;
      readyRef.current?.();
      finishedRef.current?.();
    });
  }, [overlayOpacity, veil]);

  const onPackReady = useCallback(() => {
    readyRef.current?.();
    if (doneRef.current || playTimerRef.current) return;
    playTimerRef.current = setTimeout(() => finish(), INVORA_OPENING_DURATION_MS);
  }, [finish]);

  useEffect(() => {
    const hideSplash = setTimeout(() => readyRef.current?.(), SPLASH_HIDE_FALLBACK_MS);
    const failSafe = setTimeout(() => finish(), INVORA_OPENING_DURATION_MS + SPLASH_HIDE_FALLBACK_MS);
    return () => {
      clearTimeout(hideSplash);
      clearTimeout(failSafe);
      if (playTimerRef.current) clearTimeout(playTimerRef.current);
    };
  }, [finish]);

  useEffect(() => {
    let cancelled = false;
    void loadInvoraOpeningSource()
      .then((source) => {
        if (cancelled) return;
        setUri(source.uri);
        setHtml(source.html || null);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const onParentMessage = (event: MessageEvent) => {
      if (event.data === 'invora-opening-done' || event.data === 'done') finish();
    };
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      window.addEventListener('message', onParentMessage);
    }
    return () => {
      if (Platform.OS === 'web' && typeof window !== 'undefined') {
        window.removeEventListener('message', onParentMessage);
      }
    };
  }, [finish]);

  const hasSource = Boolean(uri || html);

  return (
    <Animated.View
      style={[styles.root, { opacity: overlayOpacity }]}
      pointerEvents="auto"
      collapsable={false}
      accessible={false}
    >
      <StatusBar style="light" hidden />
      {hasSource ? (
        <OpeningErrorGate>
          {Platform.OS === 'web' ? (
            <WebOpeningFrame html={html ?? ''} uri={uri} onLoad={onPackReady} />
          ) : (
            <FrozenOpeningWebView
              html={html ?? ''}
              uri={uri}
              onDone={finish}
              onLoad={onPackReady}
            />
          )}
        </OpeningErrorGate>
      ) : null}
      <Animated.View pointerEvents="none" style={[styles.nightVeil, { opacity: veil }]} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: INVORA_OPENING_BG,
  },
  fill: {
    flex: 1,
    backgroundColor: INVORA_OPENING_BG,
  },
  nightVeil: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: INVORA_OPENING_BG,
    zIndex: 2,
  },
});

/**
 * Animation d'accueil officielle (avant connexion) : scène cinématique
 * fournie par le fondateur (téléphone 3D, invitations, billet, plan de salle,
 * encaissement, scan, tableau de bord, logo en points), recolorée sans or.
 *
 * Le document HTML est livré comme fichier (asset Metro), jamais inliné en JS :
 * iframe sur le web, WebView sur téléphone. Les boutons restent natifs.
 */
import { createElement, useEffect, useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';

const ACCUEIL_BG = '#0B0E14';

async function resolveAccueilUri(): Promise<string | null> {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { Asset } = require('expo-asset') as typeof import('expo-asset');
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const mod = require('../../assets/intro/accueil/invora-accueil.html') as number;
    const asset = Asset.fromModule(mod);
    if (Platform.OS !== 'web') await asset.downloadAsync();
    return asset.localUri || asset.uri || null;
  } catch {
    return null;
  }
}

export function InvoraAccueilAnimation() {
  const [uri, setUri] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    void resolveAccueilUri().then((next) => {
      if (alive) setUri(next);
    });
    return () => {
      alive = false;
    };
  }, []);

  if (!uri) return <View style={styles.fill} />;

  if (Platform.OS === 'web') {
    return (
      <View style={styles.fill}>
        {createElement('iframe', {
          src: uri,
          title: 'INVORA — accueil animé',
          style: { border: 0, width: '100%', height: '100%', display: 'block', background: ACCUEIL_BG },
        })}
      </View>
    );
  }

  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { WebView } = require('react-native-webview') as typeof import('react-native-webview');
  return (
    <WebView
      source={{ uri }}
      style={styles.fill}
      containerStyle={styles.fill}
      originWhitelist={['*']}
      allowFileAccess
      allowFileAccessFromFileURLs
      allowingReadAccessToURL={uri}
      javaScriptEnabled
      scrollEnabled={false}
      bounces={false}
      overScrollMode="never"
      setSupportMultipleWindows={false}
      mediaPlaybackRequiresUserAction
      androidLayerType="hardware"
    />
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: ACCUEIL_BG },
});

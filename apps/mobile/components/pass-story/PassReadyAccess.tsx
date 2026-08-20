import { forwardRef, useImperativeHandle, useMemo, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import ViewShot, { captureRef } from 'react-native-view-shot';
import { OfficialAccessPass } from '@/components/access-identity/OfficialAccessPass';
import {
  accessPassLiveFromDigitalPass,
  accessPassTypeFromLabel,
} from '@/lib/access-identity/from-pass';
import { normalizeShareableFileUri } from '@/lib/share-file-uri';
import type { DigitalPass } from '@/types/digital-pass';

export type PassReadyAccessHandle = {
  captureAccess: () => Promise<string>;
};

type Props = {
  pass: DigitalPass;
};

/** Première page : carte Accès seule (pas de Mother Card). */
export const PassReadyAccess = forwardRef<PassReadyAccessHandle, Props>(
  function PassReadyAccess({ pass }, ref) {
    const accessShotRef = useRef<ViewShot>(null);

    const passType = useMemo(
      () => accessPassTypeFromLabel(pass.accessTypeLabel || pass.passType),
      [pass.accessTypeLabel, pass.passType],
    );
    const accessLive = useMemo(() => accessPassLiveFromDigitalPass(pass), [pass]);

    useImperativeHandle(ref, () => ({
      captureAccess: async () => {
        await new Promise((r) => setTimeout(r, 280));
        if (!accessShotRef.current) throw new Error('Capture Accès indisponible.');
        const accessCapture = accessShotRef.current.capture;
        const accessRaw =
          typeof accessCapture === 'function'
            ? await accessCapture.call(accessShotRef.current)
            : await captureRef(accessShotRef, { format: 'png', quality: 1, result: 'tmpfile' });
        const accessUri = normalizeShareableFileUri(String(accessRaw));
        if (!accessUri.startsWith('file://') && !accessUri.startsWith('content://')) {
          throw new Error('Capture Accès échouée.');
        }
        return accessUri;
      },
    }));

    return (
      <View style={styles.wrap}>
        <ViewShot
          ref={accessShotRef}
          style={styles.shot}
          options={{ format: 'png', quality: 1, result: 'tmpfile' }}
          collapsable={false}
        >
          <OfficialAccessPass type={passType} live={accessLive} size="md" />
        </ViewShot>
      </View>
    );
  },
);

const styles = StyleSheet.create({
  wrap: {
    width: '100%',
    alignItems: 'center',
  },
  shot: {
    alignItems: 'center',
  },
});

import { StyleSheet, View } from 'react-native';

import { palette, withAlpha } from '../theme';

const STRIPS = 20;

/** Dissolve a base do hero no fundo da página. */
export function BottomFade({ height = 140 }: { height?: number }) {
  return (
    <View pointerEvents="none" style={[styles.bottomFade, { height }]}>
      {Array.from({ length: STRIPS }, (_, i) => (
        <View
          key={i}
          style={{
            flex: 1,
            backgroundColor: withAlpha(palette.background, Math.pow((i + 1) / STRIPS, 1.6)),
          }}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  bottomFade: { position: 'absolute', left: 0, right: 0, bottom: 0 },
});

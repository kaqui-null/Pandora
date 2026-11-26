import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { useMotion } from '../motion';
import { palette } from '../theme';

/** Botão discreto para pausar/ativar o movimento do universo. */
export function MotionToggle() {
  const { motion, osReduced, toggle } = useMotion();
  return (
    <View pointerEvents="box-none" style={styles.wrap}>
      {osReduced && !motion ? (
        <Text style={styles.note}>Seu sistema pede menos movimento</Text>
      ) : null}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={motion ? 'Pausar movimento do universo' : 'Ativar movimento do universo'}
        onPress={toggle}
        style={({ pressed }) => [styles.btn, pressed && { opacity: 0.7 }, webCursor]}>
        <Text style={styles.btnText}>{motion ? '❚❚  Pausar movimento' : '▶  Ativar movimento'}</Text>
      </Pressable>
    </View>
  );
}

const webCursor = Platform.OS === 'web' ? ({ cursor: 'pointer' } as object) : null;

const styles = StyleSheet.create({
  wrap: { position: 'absolute', right: 16, bottom: 20, zIndex: 60, alignItems: 'flex-end', gap: 6 },
  note: { color: palette.mutedForeground, fontSize: 11 },
  btn: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(245,174,75,0.28)',
    backgroundColor: 'rgba(6,11,19,0.6)',
    paddingHorizontal: 14,
    paddingVertical: 8,
    ...(Platform.OS === 'web' ? ({ backdropFilter: 'blur(8px)' } as object) : null),
  },
  btnText: { color: palette.foreground, fontSize: 11, letterSpacing: 1.2, fontWeight: '600' },
});

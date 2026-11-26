import { Platform, StyleSheet, Text, View } from 'react-native';

import { useApp } from '@/features/app/store';
import { palette, withAlpha } from '@/features/home/theme';

const TONES = { ok: '#65C86B', erro: '#F66D67', info: '#49B8B8' } as const;

/** Aviso rápido (toast) global. */
export default function ToastHost() {
  const { toast } = useApp();
  if (!toast) return null;
  const color = TONES[toast.tone];
  return (
    <View pointerEvents="none" style={styles.wrap}>
      <View style={[styles.toast, { borderColor: withAlpha(color, 0.5) }]}>
        <View style={[styles.dot, { backgroundColor: color }]} />
        <Text style={styles.text}>{toast.msg}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: Platform.OS === 'web' ? 28 : 92,
    alignItems: 'center',
    zIndex: 200,
    paddingHorizontal: 16,
  },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: 999,
    borderWidth: 1,
    backgroundColor: 'rgba(8, 14, 22, 0.94)',
    paddingHorizontal: 18,
    paddingVertical: 12,
    boxShadow: '0 12px 40px rgba(0,0,0,0.5)',
  },
  dot: { width: 8, height: 8, borderRadius: 4 },
  text: { color: palette.foreground, fontSize: 14, fontWeight: '500' },
});

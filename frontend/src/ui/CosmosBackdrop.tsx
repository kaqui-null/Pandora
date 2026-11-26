import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';

/** Fundo estrelado estático e leve para as páginas internas. */
export function CosmosBackdrop() {
  const stars = useMemo(() => {
    let a = 20260;
    const r = () => {
      a = (a * 16807) % 2147483647;
      return a / 2147483647;
    };
    return Array.from({ length: 70 }, () => ({ x: r() * 100, y: r() * 100, s: 1 + r() * 1.6, o: 0.25 + r() * 0.6 }));
  }, []);
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <View style={[styles.glow, { left: '78%', top: '8%', boxShadow: '0 0 260px 130px rgba(245,174,75,0.07)' }]} />
      <View style={[styles.glow, { left: '12%', top: '62%', boxShadow: '0 0 260px 120px rgba(73,184,184,0.06)' }]} />
      <View style={[styles.glow, { left: '55%', top: '90%', boxShadow: '0 0 240px 110px rgba(120,84,210,0.05)' }]} />
      {stars.map((s, i) => (
        <View
          key={i}
          style={{
            position: 'absolute',
            left: `${s.x}%`,
            top: `${s.y}%`,
            width: s.s,
            height: s.s,
            borderRadius: 2,
            backgroundColor: '#FFFFFF',
            opacity: s.o,
          }}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  glow: { position: 'absolute', width: 60, height: 60, borderRadius: 30 },
});

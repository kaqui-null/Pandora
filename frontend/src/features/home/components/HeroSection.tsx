import { useRouter } from 'expo-router';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { MotionProvider } from '../motion';
import { HOME_ROUTES } from '../routes';
import { palette } from '../theme';
import { ClientUniverse } from '../universe/Universe';
import { useViewportHeight, useViewportWidth } from '../useViewportWidth';
import { BottomFade } from './HeroImmersion';
import { MotionToggle } from './MotionToggle';

function HeroInner() {
  const router = useRouter();
  const width = useViewportWidth();
  const compact = width < 820;
  const viewH = useViewportHeight();
  const height = compact ? 820 : Math.min(900, Math.max(640, viewH));
  const top = compact ? (Platform.OS === 'web' ? 120 : 56) : 150;

  return (
    <View style={[styles.hero, { height }]}>
      <ClientUniverse w={width} h={height} compact={compact} />

      <View pointerEvents="box-none" style={[StyleSheet.absoluteFill, styles.center]}>
        <View pointerEvents="box-none" style={[styles.content, { paddingTop: top }]}>
          <Text style={styles.eyebrow}>UMA LUA DE SATURNO</Text>

          <Text style={[styles.title, compact && styles.titleCompact]}>
            Tudo o que você consome, <Text style={styles.titleAccent}>em uma só órbita.</Text>
          </Text>

          <Text style={styles.description}>
            Filmes, séries, jogos, livros e músicas: registre, avalie, discuta e planeje o que cabe na
            sua rotina.
          </Text>

          <View pointerEvents="box-none" style={styles.actions}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Explorar catálogo"
              onPress={() => router.push(HOME_ROUTES.catalogo)}
              style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}>
              <Text style={styles.primaryText}>Explorar catálogo</Text>
              <Text style={styles.primaryText}>→</Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Tenho tempo livre"
              onPress={() => router.push(HOME_ROUTES.tempoLivre)}
              style={({ pressed }) => [styles.outlineButton, pressed && styles.pressed]}>
              <Text style={styles.outlineText}>Tenho tempo livre</Text>
            </Pressable>
          </View>

          <Text style={styles.hint}>
            {Platform.OS === 'web' ? 'Passe o mouse sobre os planetas' : 'Toque nos planetas'} para explorar cada seção
          </Text>
        </View>
      </View>

      <BottomFade height={110} />
      <MotionToggle />
    </View>
  );
}

export function HeroSection() {
  return (
    <MotionProvider>
      <HeroInner />
    </MotionProvider>
  );
}

const styles = StyleSheet.create({
  hero: { overflow: 'hidden', backgroundColor: palette.background },
  center: { alignItems: 'center' },
  content: { width: '100%', maxWidth: 1152, paddingHorizontal: 16, zIndex: 10 },
  eyebrow: {
    color: palette.accent,
    fontSize: 12,
    letterSpacing: 3.6,
    marginBottom: 16,
    fontFamily: 'monospace',
  },
  title: {
    maxWidth: 580,
    color: palette.foreground,
    fontSize: 60,
    lineHeight: 66,
    fontWeight: '700',
  },
  titleCompact: { fontSize: 40, lineHeight: 46 },
  titleAccent: { color: palette.primary },
  description: {
    maxWidth: 440,
    marginTop: 24,
    color: palette.mutedForeground,
    fontSize: 18,
    lineHeight: 28,
  },
  actions: { marginTop: 32, flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  primaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: 999,
    backgroundColor: palette.primary,
    paddingHorizontal: 24,
    paddingVertical: 13,
  },
  primaryText: { color: palette.primaryForeground, fontSize: 15, fontWeight: '600' },
  outlineButton: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: palette.border,
    backgroundColor: 'rgba(5,9,17,0.5)',
    paddingHorizontal: 24,
    paddingVertical: 13,
  },
  outlineText: { color: palette.foreground, fontSize: 15, fontWeight: '600' },
  pressed: { opacity: 0.75, transform: [{ scale: 0.98 }] },
  hint: {
    marginTop: 28,
    maxWidth: 380,
    color: palette.mutedForeground,
    fontSize: 12,
    letterSpacing: 0.4,
    opacity: 0.8,
  },
});

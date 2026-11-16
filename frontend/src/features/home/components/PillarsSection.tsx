import { useRouter } from 'expo-router';
import { Pressable, type PressableStateCallbackType, StyleSheet, Text, View } from 'react-native';

import { pilares } from '../data';
import { HOME_ROUTES } from '../routes';
import { palette } from '../theme';

type HoverState = PressableStateCallbackType & { hovered?: boolean };

export function PillarsSection() {
  const router = useRouter();

  return (
    <View style={styles.row}>
      {pilares.map((p) => (
        <Pressable
          key={p.titulo}
          accessibilityRole="button"
          accessibilityLabel={p.titulo}
          onPress={() => router.push(HOME_ROUTES[p.rota])}
          style={(state: HoverState) => [
            styles.card,
            (state.hovered || state.pressed) && styles.cardActive,
          ]}>
          <Text style={styles.glyph}>{p.glyph}</Text>
          <Text style={styles.title}>{p.titulo}</Text>
          <Text style={styles.description}>{p.descricao}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 16 },
  card: {
    flexGrow: 1,
    flexBasis: 260,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: palette.border,
    backgroundColor: palette.card,
    padding: 24,
  },
  cardActive: { borderColor: 'rgba(245, 174, 75, 0.6)' },
  glyph: { color: palette.primary, fontSize: 24 },
  title: { marginTop: 16, color: palette.foreground, fontSize: 16, fontWeight: '600' },
  description: { marginTop: 8, color: palette.mutedForeground, fontSize: 14, lineHeight: 21 },
});

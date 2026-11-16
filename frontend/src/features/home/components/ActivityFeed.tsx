import { useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { formatNota } from '../backlog';

import { feed, getObra } from '../data';
import { HOME_ROUTES } from '../routes';
import { palette } from '../theme';
import { CategoriaBadge } from './CategoriaBadge';

export function ActivityFeed() {
  const router = useRouter();

  return (
    <View>
      <Text style={styles.heading}>Atividade</Text>
      <View style={styles.list}>
        {feed.map((item, i) => {
          const obra = getObra(item.obra);
          if (!obra) return null;
          return (
            <View key={i} style={styles.item}>
              <Text style={styles.text}>
                <Text style={styles.user}>@{item.usuario}</Text> {item.acao}{' '}
                <Text
                  accessibilityRole="link"
                  onPress={() => router.push(HOME_ROUTES.obra)}
                  style={styles.obra}>
                  {obra.titulo}
                </Text>
              </Text>
              <View style={styles.meta}>
                <CategoriaBadge categoria={obra.categoria} />
                {item.nota !== undefined && (
                  <Text style={styles.nota}>★ {formatNota(item.nota)}</Text>
                )}
                <Text style={styles.quando}>{item.quando}</Text>
              </View>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  heading: { marginBottom: 16, color: palette.foreground, fontSize: 24, fontWeight: '700' },
  list: { gap: 12 },
  item: {
    borderRadius: 12,
    borderWidth: 1,
    borderColor: palette.border,
    backgroundColor: palette.card,
    padding: 16,
  },
  text: { color: palette.foreground, fontSize: 14, lineHeight: 21 },
  user: { color: palette.accent, fontWeight: '600' },
  obra: { fontWeight: '600' },
  meta: { marginTop: 8, flexDirection: 'row', alignItems: 'center', gap: 8 },
  nota: { color: palette.primary, fontSize: 12 },
  quando: { marginLeft: 'auto', color: palette.mutedForeground, fontSize: 12 },
});

import { StyleSheet, Text, View } from 'react-native';

import type { Categoria } from '../backlog';

import { categoriaInfo, withAlpha } from '../theme';

export function CategoriaBadge({ categoria }: { categoria: Categoria }) {
  const { label, glyph, color } = categoriaInfo[categoria];
  return (
    <View style={[styles.badge, { backgroundColor: withAlpha(color, 0.15) }]}>
      <Text style={[styles.text, { color }]}>
        {glyph} {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  text: { fontSize: 11, fontWeight: '600' },
});

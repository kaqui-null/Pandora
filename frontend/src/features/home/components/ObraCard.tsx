import { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { useCapa } from '../../app/capas';
import { duracaoMinutos, formatDuracao, formatNota } from '../backlog';

import type { Obra } from '../data';
import { categoriaInfo, palette, withAlpha } from '../theme';

export function ObraCover({ obra }: { obra: Obra }) {
  const { glyph, color } = categoriaInfo[obra.categoria];
  // capa vem do banco (omdb); se nao tiver ou a imagem falhar, cai no quadrado colorido
  const capa = useCapa(obra);
  const [erro, setErro] = useState(false);

  if (capa && !erro) {
    return (
      <View style={styles.cover}>
        <Image
          source={{ uri: capa }}
          style={StyleSheet.absoluteFill}
          resizeMode="cover"
          accessibilityLabel={`Capa de ${obra.titulo}`}
          onError={() => setErro(true)}
        />
      </View>
    );
  }

  return (
    <View style={[styles.cover, { backgroundColor: withAlpha(color, 0.15) }]}>
      <Text style={[styles.coverGlyph, { color }]}>{glyph}</Text>
      <Text style={styles.coverTitle} numberOfLines={2}>
        {obra.titulo}
      </Text>
    </View>
  );
}

export function ObraCard({ obra, onPress }: { obra: Obra; onPress?: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${obra.titulo}, nota ${formatNota(obra.nota)}`}
      onPress={onPress}
      style={({ pressed }) => [pressed && styles.pressed]}>
      <ObraCover obra={obra} />
      <View style={styles.meta}>
        <Text style={styles.nota}>★ {formatNota(obra.nota)}</Text>
        <Text style={styles.duracao}>◷ {formatDuracao(duracaoMinutos(obra))}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  cover: {
    aspectRatio: 2 / 3,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: palette.border,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  coverGlyph: { fontSize: 40, opacity: 0.6 },
  coverTitle: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    padding: 8,
    textAlign: 'center',
    fontSize: 11,
    fontWeight: '600',
    color: palette.foreground,
    backgroundColor: withAlpha(palette.background, 0.7),
  },
  meta: {
    marginTop: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  nota: { fontSize: 11, color: palette.primary },
  duracao: { fontSize: 11, color: palette.mutedForeground },
  pressed: { opacity: 0.75, transform: [{ translateY: -3 }] },
});
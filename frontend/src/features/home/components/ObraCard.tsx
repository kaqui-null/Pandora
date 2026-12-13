import { useEffect, useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { useCapa } from '../../app/capas';
import { duracaoMinutos, formatDuracao, formatNota } from '../backlog';

import type { Obra } from '../data';
import { categoriaInfo, palette, withAlpha } from '../theme';

export function ObraCover({ obra }: { obra: Obra }) {
  const { glyph, color } = categoriaInfo[obra.categoria];
  // capa vem do banco (omdb); se nao tiver ou a imagem falhar, cai no quadrado colorido
  const capa = useCapa(obra);
  const [tentativa, setTentativa] = useState(0);
  const [erro, setErro] = useState(false);

  // se a url mudar (ex: a lista de capas chegou depois), zera o estado de erro
  useEffect(() => {
    setErro(false);
    setTentativa(0);
  }, [capa]);

  // logos (wikimedia) sao horizontais: mostra inteiro em vez de cortar
  const contain = !!capa && capa.includes('wikimedia');

  if (capa && !erro) {
    return (
      <View style={[styles.cover, contain && { backgroundColor: withAlpha(color, 0.15) }]}>
        <Image
          key={tentativa}
          source={{ uri: capa }}
          style={contain ? styles.imageContain : StyleSheet.absoluteFill}
          resizeMode={contain ? 'contain' : 'cover'}
          accessibilityLabel={`Capa de ${obra.titulo}`}
          onError={() => {
            // com 27 imagens carregando juntas alguma pode falhar; tenta de novo antes de desistir
            console.warn('[capa] falhou:', obra.titulo, capa);
            if (tentativa < 2) setTimeout(() => setTentativa((t) => t + 1), 1500 * (tentativa + 1));
            else setErro(true);
          }}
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
  imageContain: { position: 'absolute', top: 12, left: 12, right: 12, bottom: 12 },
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
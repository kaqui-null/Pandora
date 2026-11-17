import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { CATEGORIAS, CATEGORIA_LABEL, UNIVERSOS, universoDaObra, type Universe, type UniverseNode } from '@/features/app/catalog';
import { useApp } from '@/features/app/store';
import { formatDuracao, duracaoMinutos, formatNota, type Categoria } from '@/features/home/backlog';
import { CategoriaBadge } from '@/features/home/components/CategoriaBadge';
import { categoriaInfo, withAlpha } from '@/features/home/theme';
import { useGo } from '@/lib/nav';
import { Btn, Card, Chip, EmptyState, SectionTitle, c } from '@/ui/kit';
import { Page } from '@/ui/Page';

export default function UniversoScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const go = useGo();
  const app = useApp();
  const alvo = String(id);
  // aceita o id de um universo ou o id de uma obra pertencente a ele
  const universo: Universe | undefined = UNIVERSOS.find((u) => u.id === alvo) ?? universoDaObra(alvo);
  const destaque = universo?.nos.some((n) => n.obraId === alvo) ? alvo : undefined;
  const [filtro, setFiltro] = useState<Categoria | null>(null);

  if (!universo) {
    return (
      <Page back eyebrow="UNIVERSOS & CONEXÕES" title="Esta obra não tem conexões" subtitle="Ainda não mapeamos ramificações para ela. Explore outros universos:">
        <Lista atual={undefined} />
        <Btn variant="outline" label="Voltar ao catálogo" onPress={() => go.push('/catalogo')} />
      </Page>
    );
  }

  const raizes = universo.nos.filter((n) => !n.pai);
  const categoriasNoUniverso = CATEGORIAS.filter((cat) => universo.nos.some((n) => app.obraById(n.obraId)?.categoria === cat));

  return (
    <Page back eyebrow="UNIVERSOS & CONEXÕES" title={universo.nome} subtitle={universo.descricao}>
      <View style={s.chips}>
        <Chip label="Todas as mídias" active={!filtro} onPress={() => setFiltro(null)} />
        {categoriasNoUniverso.map((cat) => (
          <Chip key={cat} label={`${categoriaInfo[cat].glyph} ${CATEGORIA_LABEL[cat]}`} color={categoriaInfo[cat].color} active={filtro === cat} onPress={() => setFiltro(filtro === cat ? null : cat)} />
        ))}
      </View>

      <Card style={{ gap: 12, borderColor: withAlpha(universo.cor, 0.3) }}>
        <Text style={[s.small, { color: universo.cor }]}>ÁRVORE DE RAMIFICAÇÕES</Text>
        {raizes.map((r) => (
          <Ramo key={r.obraId} no={r} universo={universo} filtro={filtro} destaque={destaque} />
        ))}
      </Card>

      <View style={{ gap: 12 }}>
        <SectionTitle>Outros universos</SectionTitle>
        <Lista atual={universo.id} />
      </View>
    </Page>
  );
}

function Lista({ atual }: { atual?: string }) {
  const go = useGo();
  return (
    <View style={s.chips}>
      {UNIVERSOS.filter((u) => u.id !== atual).map((u) => (
        <Chip key={u.id} label={u.nome} color={u.cor} onPress={() => go.push(`/universo/${u.id}`)} />
      ))}
    </View>
  );
}

function Ramo({ no, universo, filtro, destaque }: { no: UniverseNode; universo: Universe; filtro: Categoria | null; destaque?: string }) {
  const app = useApp();
  const go = useGo();
  const obra = app.obraById(no.obraId);
  if (!obra) return null;
  const filhos = universo.nos.filter((n) => n.pai === no.obraId);
  const opaco = !!filtro && obra.categoria !== filtro;
  const ativo = destaque === no.obraId;
  const cor = categoriaInfo[obra.categoria];

  return (
    <View>
      <Card
        pad={14}
        onPress={() => go.push(`/obra/${obra.id}`)}
        style={[s.node, opaco && { opacity: 0.35 }, ativo && { borderColor: universo.cor, backgroundColor: withAlpha(universo.cor, 0.08) }]}>
        <View style={[s.tile, { backgroundColor: withAlpha(cor.color, 0.16) }]}>
          <Text style={{ color: cor.color, fontSize: 22 }}>{cor.glyph}</Text>
        </View>
        <View style={{ flex: 1, gap: 4 }}>
          <Text style={s.relacao}>{no.relacao.toUpperCase()}</Text>
          <Text style={s.titulo} numberOfLines={2}>{obra.titulo}</Text>
          <View style={s.meta}>
            <CategoriaBadge categoria={obra.categoria} />
            <Text style={s.mut}>{obra.ano}</Text>
            <Text style={s.mut}>◷ {formatDuracao(duracaoMinutos(obra))}</Text>
            <Text style={s.nota}>★ {formatNota(app.mediaObra(obra.id).media)}</Text>
          </View>
        </View>
        <Pressable accessibilityRole="button" onPress={() => go.push(`/imersao/${obra.id}`)} hitSlop={8}>
          <Text style={s.imersao}>◐ Imersão</Text>
        </Pressable>
      </Card>

      {filhos.length > 0 ? (
        <View style={[s.branch, { borderLeftColor: withAlpha(universo.cor, 0.45) }]}>
          {filhos.map((f) => (
            <View key={f.obraId} style={{ marginTop: 12 }}>
              <View style={[s.connector, { backgroundColor: withAlpha(universo.cor, 0.45) }]} />
              <Ramo no={f} universo={universo} filtro={filtro} destaque={destaque} />
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
}

const s = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  small: { fontSize: 11, letterSpacing: 2.4, fontFamily: 'monospace' },
  node: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  tile: { width: 52, height: 52, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  relacao: { color: c.accent, fontSize: 10, letterSpacing: 2, fontFamily: 'monospace' },
  titulo: { color: c.foreground, fontSize: 16, fontWeight: '700' },
  meta: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 10 },
  mut: { color: c.mutedForeground, fontSize: 12 },
  nota: { color: c.primary, fontSize: 12 },
  imersao: { color: c.primary, fontSize: 12, fontWeight: '600' },
  branch: { marginLeft: 26, paddingLeft: 20, borderLeftWidth: 2 },
  connector: { position: 'absolute', left: -20, top: 36, width: 20, height: 2 },
});

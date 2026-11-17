import { useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { CATEGORIA_LABEL, UNIVERSOS, universoDaObra, type CatalogObra } from '@/features/app/catalog';
import { useApp } from '@/features/app/store';
import { duracaoMinutos, formatDuracao, formatNota } from '@/features/home/backlog';
import { CategoriaBadge } from '@/features/home/components/CategoriaBadge';
import { categoriaInfo, withAlpha } from '@/features/home/theme';
import { useGo } from '@/lib/nav';
import { Btn, Card, EmptyState, SectionTitle, c } from '@/ui/kit';
import { Page } from '@/ui/Page';

interface KitItem {
  obra: CatalogObra;
  motivo: string;
  score: number;
  secao: string;
}

const SECOES = ['Para ouvir durante', 'Para ver no fim de semana', 'Documentários e bastidores', 'Para ler depois', 'Para jogar depois'];

function secaoDe(o: CatalogObra): string {
  if (o.categoria === 'musica') return SECOES[0];
  if (o.generos.includes('Documentário')) return SECOES[2];
  if (o.categoria === 'filme' || o.categoria === 'serie') return SECOES[1];
  if (o.categoria === 'livro') return SECOES[3];
  return SECOES[4];
}

const RITUAL = ['Luzes baixas', 'Celular no silencioso', 'Bebida e lanche prontos', 'Fones ou caixa de som no ponto'];

export default function ImersaoScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const app = useApp();
  const go = useGo();
  const obra = app.obraById(String(id));
  const [ritual, setRitual] = useState<string[]>([]);

  const kit = useMemo(() => {
    if (!obra) return [] as KitItem[];
    const uni = universoDaObra(obra.id);
    const itens: KitItem[] = [];
    for (const o of app.catalog) {
      if (o.id === obra.id) continue;
      let score = 0;
      let motivo = '';
      if (uni && uni.nos.some((n) => n.obraId === o.id)) {
        score += 5;
        motivo = `Mesmo universo: ${uni.nome}`;
      }
      if (obra.tema && o.tema === obra.tema) {
        score += 3;
        motivo = motivo || `Tema em comum: ${obra.tema}`;
      }
      const comuns = o.generos.filter((g) => obra.generos.includes(g));
      if (comuns.length) {
        score += comuns.length;
        motivo = motivo || `Gêneros em comum: ${comuns.join(', ')}`;
      }
      if (score > 0 && o.categoria !== obra.categoria) score += 1;
      if (score > 0) itens.push({ obra: o, motivo, score, secao: secaoDe(o) });
    }
    return itens.sort((a, b) => b.score - a.score);
  }, [app.catalog, obra]);

  if (!obra) {
    return (
      <Page back>
        <Card><EmptyState glyph="∅" title="Obra não encontrada" /></Card>
      </Page>
    );
  }

  const uni = universoDaObra(obra.id);
  const cor = categoriaInfo[obra.categoria].color;
  const naLista = app.backlog.some((i) => i.obraId === obra.id);

  const comecar = () => {
    if (!app.me) return go.push('/login');
    if (!naLista) app.addToBacklog(obra.id);
    app.setStatus(obra.id, 'andamento');
    app.notify('Boa sessão! A obra foi marcada como em andamento.');
  };

  return (
    <Page back eyebrow="MODO IMERSÃO" title={obra.titulo} subtitle="Um kit de consumo complementar para viver esta obra por inteiro: trilha, filmes, documentários e leituras do mesmo clima.">
      <Card style={[s.hero, { borderColor: withAlpha(cor, 0.4) }]}>
        <View style={{ flex: 1, minWidth: 240, gap: 10 }}>
          <View style={s.meta}>
            <CategoriaBadge categoria={obra.categoria} />
            <Text style={s.mut}>{CATEGORIA_LABEL[obra.categoria]} · {formatDuracao(duracaoMinutos(obra))}</Text>
            {uni ? <Text style={[s.mut, { color: uni.cor }]}>Universo {uni.nome}</Text> : null}
          </View>
          <Text style={s.p}>{obra.sinopse}</Text>
          <View style={s.meta}>
            <Btn icon="▶" label="Começar agora" onPress={comecar} />
            <Btn variant="outline" label="Ver página da obra" onPress={() => go.push(`/obra/${obra.id}`)} />
            {uni ? <Btn variant="ghost" icon="⌬" label="Ver universo" onPress={() => go.push(`/universo/${obra.id}`)} /> : null}
          </View>
        </View>

        <View style={s.ritual}>
          <Text style={s.small}>RITUAL DE IMERSÃO</Text>
          {RITUAL.map((r) => {
            const on = ritual.includes(r);
            return (
              <Pressable key={r} accessibilityRole="checkbox" accessibilityState={{ checked: on }} onPress={() => setRitual((l) => (on ? l.filter((x) => x !== r) : [...l, r]))} style={s.check}>
                <View style={[s.box, on && { backgroundColor: c.primary, borderColor: c.primary }]}>{on ? <Text style={{ color: c.primaryForeground, fontSize: 12, fontWeight: '800' }}>✓</Text> : null}</View>
                <Text style={[s.p, on && { color: c.foreground }]}>{r}</Text>
              </Pressable>
            );
          })}
          {ritual.length === RITUAL.length ? <Text style={[s.mut, { color: c.success }]}>Tudo pronto. Bom proveito!</Text> : null}
        </View>
      </Card>

      {kit.length === 0 ? (
        <Card><EmptyState glyph="◐" title="Ainda não há kit para esta obra" text="Cadastre mais obras do mesmo universo ou gênero para montar o kit complementar." /></Card>
      ) : (
        SECOES.map((secao) => {
          const itens = kit.filter((k) => k.secao === secao).slice(0, 3);
          if (!itens.length) return null;
          return (
            <View key={secao} style={{ gap: 12 }}>
              <SectionTitle>{secao}</SectionTitle>
              <View style={s.grid}>
                {itens.map((k) => (
                  <Card key={k.obra.id} pad={16} style={s.kitCard}>
                    <View style={s.meta}>
                      <View style={[s.tile, { backgroundColor: withAlpha(categoriaInfo[k.obra.categoria].color, 0.16) }]}>
                        <Text style={{ color: categoriaInfo[k.obra.categoria].color, fontSize: 20 }}>{categoriaInfo[k.obra.categoria].glyph}</Text>
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={s.titulo} numberOfLines={2}>{k.obra.titulo}</Text>
                        <Text style={s.mut}>{k.obra.autor} · {k.obra.ano}</Text>
                      </View>
                    </View>
                    <Text style={s.motivo}>{k.motivo}</Text>
                    <View style={s.meta}>
                      <Text style={s.nota}>★ {formatNota(app.mediaObra(k.obra.id).media)}</Text>
                      <Text style={s.mut}>◷ {formatDuracao(duracaoMinutos(k.obra))}</Text>
                    </View>
                    <View style={s.meta}>
                      <Btn size="sm" variant="soft" label="+ Para Depois" onPress={() => (app.me ? app.addToBacklog(k.obra.id) : go.push('/login'))} />
                      <Btn size="sm" variant="ghost" label="Abrir" onPress={() => go.push(`/obra/${k.obra.id}`)} />
                    </View>
                  </Card>
                ))}
              </View>
            </View>
          );
        })
      )}

      <Text style={s.mut}>{UNIVERSOS.length} universos mapeados no catálogo.</Text>
    </Page>
  );
}

const s = StyleSheet.create({
  hero: { flexDirection: 'row', flexWrap: 'wrap', gap: 24 },
  meta: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 10 },
  mut: { color: c.mutedForeground, fontSize: 12 },
  p: { color: c.mutedForeground, fontSize: 14, lineHeight: 21 },
  small: { color: c.accent, fontSize: 11, letterSpacing: 2.4, fontFamily: 'monospace', marginBottom: 4 },
  ritual: { flexBasis: 260, flexGrow: 1, gap: 10 },
  check: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  box: { width: 20, height: 20, borderRadius: 6, borderWidth: 1, borderColor: c.border, alignItems: 'center', justifyContent: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 14 },
  kitCard: { flexBasis: 280, flexGrow: 1, gap: 12 },
  tile: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  titulo: { color: c.foreground, fontSize: 15, fontWeight: '700' },
  motivo: { color: c.accent, fontSize: 12 },
  nota: { color: c.primary, fontSize: 12 },
});

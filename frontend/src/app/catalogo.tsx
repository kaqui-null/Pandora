import { useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { CATEGORIAS, CATEGORIA_LABEL, GENEROS } from '@/features/app/catalog';
import { useApp } from '@/features/app/store';
import { ObraCard } from '@/features/home/components/ObraCard';
import { categoriaInfo } from '@/features/home/theme';
import { useViewportWidth } from '@/features/home/useViewportWidth';
import { useGo } from '@/lib/nav';
import { Btn, Card, Chip, EmptyState, Field, c } from '@/ui/kit';
import { Page } from '@/ui/Page';
import type { Categoria } from '@/features/home/backlog';

type Ordem = 'nota' | 'ano' | 'titulo';
const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

export default function CatalogoScreen() {
  const { catalog, mediaObra } = useApp();
  const go = useGo();
  const width = useViewportWidth();
  const params = useLocalSearchParams<{ q?: string; tipo?: string }>();

  const [q, setQ] = useState('');
  const [tipos, setTipos] = useState<Categoria[]>([]);
  const [generos, setGeneros] = useState<string[]>([]);
  const [de, setDe] = useState('');
  const [ate, setAte] = useState('');
  const [autor, setAutor] = useState('');
  const [ordem, setOrdem] = useState<Ordem>('nota');

  useEffect(() => {
    if (typeof params.q === 'string') setQ(params.q);
    if (typeof params.tipo === 'string' && CATEGORIAS.includes(params.tipo as Categoria)) setTipos([params.tipo as Categoria]);
  }, [params.q, params.tipo]);

  const toggle = <T,>(list: T[], v: T) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

  const resultado = useMemo(() => {
    const nq = norm(q.trim());
    const na = norm(autor.trim());
    const anoDe = parseInt(de, 10);
    const anoAte = parseInt(ate, 10);
    return catalog
      .filter((o) => {
        if (nq && !norm(`${o.titulo} ${o.autor} ${o.generos.join(' ')}`).includes(nq)) return false;
        if (tipos.length && !tipos.includes(o.categoria)) return false;
        if (generos.length && !generos.some((g) => o.generos.includes(g))) return false;
        if (na && !norm(o.autor).includes(na)) return false;
        if (!Number.isNaN(anoDe) && o.ano < anoDe) return false;
        if (!Number.isNaN(anoAte) && o.ano > anoAte) return false;
        return true;
      })
      .sort((a, b) =>
        ordem === 'nota' ? mediaObra(b.id).media - mediaObra(a.id).media : ordem === 'ano' ? b.ano - a.ano : a.titulo.localeCompare(b.titulo),
      );
  }, [catalog, q, tipos, generos, de, ate, autor, ordem, mediaObra]);

  const filtrando = !!(q || tipos.length || generos.length || de || ate || autor);
  const limpar = () => {
    setQ('');
    setTipos([]);
    setGeneros([]);
    setDe('');
    setAte('');
    setAutor('');
  };

  const cols = width < 520 ? 2 : width < 800 ? 3 : width < 1100 ? 4 : 6;

  return (
    <Page
      eyebrow="CATÁLOGO UNIFICADO"
      title="Tudo em um só lugar"
      subtitle="Filmes, séries, jogos, livros e músicas. Busque e filtre por tipo, gênero, ano e autor.">
      <Card style={{ gap: 16 }}>
        <Field
          value={q}
          onChangeText={setQ}
          placeholder="Buscar por título, autor ou gênero…"
          returnKeyType="search"
          right={q ? <Text onPress={() => setQ('')} style={{ color: c.mutedForeground, fontSize: 18 }}>✕</Text> : <Text style={{ color: c.mutedForeground }}>⌕</Text>}
        />

        <View style={s.group}>
          <Text style={s.groupLabel}>TIPO DE MÍDIA</Text>
          <View style={s.chips}>
            {CATEGORIAS.map((cat) => (
              <Chip key={cat} label={`${categoriaInfo[cat].glyph} ${CATEGORIA_LABEL[cat]}`} color={categoriaInfo[cat].color} active={tipos.includes(cat)} onPress={() => setTipos((t) => toggle(t, cat))} />
            ))}
          </View>
        </View>

        <View style={s.group}>
          <Text style={s.groupLabel}>GÊNERO</Text>
          <View style={s.chips}>
            {GENEROS.map((g) => (
              <Chip key={g} label={g} active={generos.includes(g)} onPress={() => setGeneros((l) => toggle(l, g))} />
            ))}
          </View>
        </View>

        <View style={s.filters}>
          <View style={{ flexBasis: 110, flexGrow: 1 }}>
            <Field label="Ano de" value={de} onChangeText={(t) => setDe(t.replace(/\D/g, '').slice(0, 4))} placeholder="1950" keyboardType="number-pad" />
          </View>
          <View style={{ flexBasis: 110, flexGrow: 1 }}>
            <Field label="Ano até" value={ate} onChangeText={(t) => setAte(t.replace(/\D/g, '').slice(0, 4))} placeholder="2026" keyboardType="number-pad" />
          </View>
          <View style={{ flexBasis: 220, flexGrow: 2 }}>
            <Field label="Autor / estúdio" value={autor} onChangeText={setAutor} placeholder="ex.: Hans Zimmer" />
          </View>
        </View>

        <View style={s.footerRow}>
          <View style={s.chips}>
            <Text style={s.groupLabel}>ORDENAR</Text>
            <Chip label="Melhor nota" active={ordem === 'nota'} onPress={() => setOrdem('nota')} />
            <Chip label="Mais recentes" active={ordem === 'ano'} onPress={() => setOrdem('ano')} />
            <Chip label="A–Z" active={ordem === 'titulo'} onPress={() => setOrdem('titulo')} />
          </View>
          {filtrando ? <Btn size="sm" variant="ghost" label="Limpar filtros" onPress={limpar} /> : null}
        </View>
      </Card>

      <Text style={s.count}>
        {resultado.length} {resultado.length === 1 ? 'obra encontrada' : 'obras encontradas'}
      </Text>

      {resultado.length === 0 ? (
        <Card>
          <EmptyState glyph="⌕" title="Nenhuma obra encontrada" text="Tente outros termos ou remova alguns filtros.">
            <Btn variant="outline" size="sm" label="Limpar filtros" onPress={limpar} />
          </EmptyState>
        </Card>
      ) : (
        <View style={s.grid}>
          {resultado.map((o) => (
            <View key={o.id} style={{ width: `${100 / cols}%`, padding: 8 }}>
              <ObraCard obra={{ ...o, nota: mediaObra(o.id).media }} onPress={() => go.push(`/obra/${o.id}`)} />
            </View>
          ))}
        </View>
      )}
    </Page>
  );
}

const s = StyleSheet.create({
  group: { gap: 8 },
  groupLabel: { color: c.accent, fontSize: 11, letterSpacing: 2.4, fontFamily: 'monospace' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center' },
  filters: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  footerRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  count: { color: c.mutedForeground, fontSize: 13 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', margin: -8 },
});

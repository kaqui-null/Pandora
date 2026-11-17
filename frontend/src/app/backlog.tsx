import { useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { CATEGORIAS, CATEGORIA_LABEL, parteConsumivel, type CatalogObra } from '@/features/app/catalog';
import { useApp } from '@/features/app/store';
import { melhorCombinacao } from '@/features/app/suggest';
import type { BacklogItem, BacklogStatus } from '@/features/app/types';
import { duracaoMinutos, formatDuracao, type Categoria } from '@/features/home/backlog';
import { CategoriaBadge } from '@/features/home/components/CategoriaBadge';
import { categoriaInfo, withAlpha } from '@/features/home/theme';
import { useGo } from '@/lib/nav';
import { BarRow, Btn, Card, Chip, EmptyState, Field, ModalSheet, RequireAuth, SectionTitle, Segmented, Stat, c } from '@/ui/kit';
import { Page } from '@/ui/Page';

const STATUS_OPTS: { key: BacklogStatus; label: string }[] = [
  { key: 'depois', label: 'Para depois' },
  { key: 'andamento', label: 'Em andamento' },
  { key: 'concluido', label: 'Concluído' },
];

export default function BacklogScreen() {
  const params = useLocalSearchParams<{ sugestao?: string }>();
  const [sugerir, setSugerir] = useState(false);

  useEffect(() => {
    if (params.sugestao) setSugerir(true);
  }, [params.sugestao]);

  return (
    <Page
      eyebrow="CROSS-MEDIA BACKLOG"
      title="Para Depois"
      subtitle="Sua fila de filmes, séries, jogos, livros e músicas, com a carga horária somada e sugestões para o tempo que você tem agora."
      right={<Btn icon="⏱" label="Tenho tempo livre" onPress={() => setSugerir(true)} />}>
      <RequireAuth text="Entre para montar sua lista Para Depois e receber sugestões por tempo livre.">
        <Conteudo />
        <SugestaoModal visible={sugerir} onClose={() => setSugerir(false)} />
      </RequireAuth>
    </Page>
  );
}

function Conteudo() {
  const app = useApp();
  const go = useGo();
  const [filtro, setFiltro] = useState<Categoria | null>(null);
  const [horasSemana, setHorasSemana] = useState(8);

  const itens = useMemo(
    () =>
      app.backlog
        .map((i) => ({ item: i, obra: app.obraById(i.obraId) }))
        .filter((x): x is { item: BacklogItem; obra: CatalogObra } => !!x.obra),
    [app.backlog, app.obraById],
  );

  const totalMin = itens.reduce((a, x) => a + duracaoMinutos(x.obra), 0);
  const porCategoria = CATEGORIAS.map((cat) => ({
    cat,
    min: itens.filter((x) => x.obra.categoria === cat).reduce((a, x) => a + duracaoMinutos(x.obra), 0),
    qtd: itens.filter((x) => x.obra.categoria === cat).length,
  })).filter((x) => x.qtd > 0);
  const maxMin = Math.max(1, ...porCategoria.map((x) => x.min));
  const semanas = totalMin / 60 / Math.max(1, horasSemana);

  const visiveis = itens.filter((x) => !filtro || x.obra.categoria === filtro);
  const andamento = visiveis.filter((x) => x.item.status === 'andamento');
  const depois = visiveis.filter((x) => x.item.status === 'depois');
  const recentes = app.diario.slice(0, 5);

  if (itens.length === 0 && recentes.length === 0) {
    return (
      <Card>
        <EmptyState glyph="◔" title="Sua lista está vazia" text="Adicione obras pelo catálogo e acompanhe quanto tempo cada uma exige.">
          <Btn label="Explorar catálogo" onPress={() => go.push('/catalogo')} />
        </EmptyState>
      </Card>
    );
  }

  return (
    <>
      {/* ───── carga horária ───── */}
      <Card style={{ gap: 18 }}>
        <View style={s.stats}>
          <Stat label="OBRAS NA LISTA" value={String(itens.length)} />
          <Stat label="CARGA HORÁRIA TOTAL" value={formatDuracao(totalMin)} />
          <Stat label={`PARA ZERAR (${horasSemana} H/SEMANA)`} value={semanas < 1 ? '< 1 semana' : `${Math.ceil(semanas)} sem.`} color={c.accent} sub={semanas >= 8 ? `≈ ${(semanas / 4.345).toFixed(1).replace('.', ',')} meses` : undefined} />
        </View>

        <View style={s.hours}>
          <Text style={s.small}>HORAS LIVRES POR SEMANA</Text>
          <View style={s.hoursRow}>
            <Btn size="sm" variant="outline" label="−" onPress={() => setHorasSemana((h) => Math.max(1, h - 1))} />
            <Text style={s.hoursValue}>{horasSemana} h</Text>
            <Btn size="sm" variant="outline" label="+" onPress={() => setHorasSemana((h) => Math.min(60, h + 1))} />
          </View>
        </View>

        <View style={{ gap: 12 }}>
          {porCategoria.map((x) => (
            <BarRow key={x.cat} label={`${categoriaInfo[x.cat].glyph} ${CATEGORIA_LABEL[x.cat]} (${x.qtd})`} value={x.min} max={maxMin} color={categoriaInfo[x.cat].color} suffix={formatDuracao(x.min)} />
          ))}
        </View>
      </Card>

      <View style={s.chips}>
        <Chip label="Todas" active={!filtro} onPress={() => setFiltro(null)} />
        {CATEGORIAS.map((cat) => (
          <Chip key={cat} label={`${categoriaInfo[cat].glyph} ${CATEGORIA_LABEL[cat]}`} color={categoriaInfo[cat].color} active={filtro === cat} onPress={() => setFiltro(filtro === cat ? null : cat)} />
        ))}
      </View>

      {andamento.length > 0 ? (
        <View style={{ gap: 12 }}>
          <SectionTitle>Em andamento</SectionTitle>
          {andamento.map((x) => (
            <ItemRow key={x.obra.id} obra={x.obra} status={x.item.status} />
          ))}
        </View>
      ) : null}

      <View style={{ gap: 12 }}>
        <SectionTitle>Para depois</SectionTitle>
        {depois.length === 0 ? (
          <Card><EmptyState glyph="✓" title="Nada pendente aqui" text="Tudo o que cabia nesse filtro já está em andamento ou concluído." /></Card>
        ) : (
          depois.map((x) => <ItemRow key={x.obra.id} obra={x.obra} status={x.item.status} />)
        )}
      </View>

      {recentes.length > 0 ? (
        <View style={{ gap: 12 }}>
          <SectionTitle>Concluídas recentemente</SectionTitle>
          {recentes.map((d) => {
            const obra = app.obraById(d.obraId);
            if (!obra) return null;
            return (
              <Card key={d.obraId} pad={14} style={s.doneRow}>
                <Text style={{ color: c.success, fontSize: 18 }}>✓</Text>
                <Pressable style={{ flex: 1 }} onPress={() => go.push(`/obra/${obra.id}`)}>
                  <Text style={s.itemTitle} numberOfLines={1}>{obra.titulo}</Text>
                  <Text style={s.meta}>concluída em {d.em.split('-').reverse().join('/')}</Text>
                </Pressable>
                <Btn size="sm" variant="ghost" label="Voltar à lista" onPress={() => app.reabrir(obra.id)} />
              </Card>
            );
          })}
        </View>
      ) : null}
    </>
  );
}

/* ───────── Item da lista com alternância de status ───────── */
function ItemRow({ obra, status }: { obra: CatalogObra; status: BacklogStatus }) {
  const app = useApp();
  const go = useGo();
  const { glyph, color } = categoriaInfo[obra.categoria];
  const parte = parteConsumivel(obra);
  return (
    <Card pad={14} style={s.itemRow}>
      <Pressable accessibilityRole="button" onPress={() => go.push(`/obra/${obra.id}`)} style={[s.mini, { backgroundColor: withAlpha(color, 0.15) }]}>
        <Text style={{ color, fontSize: 22 }}>{glyph}</Text>
      </Pressable>

      <View style={{ flex: 1, minWidth: 180, gap: 4 }}>
        <Pressable onPress={() => go.push(`/obra/${obra.id}`)}>
          <Text style={s.itemTitle} numberOfLines={2}>{obra.titulo}</Text>
        </Pressable>
        <View style={s.badges}>
          <CategoriaBadge categoria={obra.categoria} />
          <Text style={s.meta}>◷ {formatDuracao(duracaoMinutos(obra))}</Text>
          {obra.categoria === 'serie' ? <Text style={s.meta}>· {parte.rotulo}</Text> : null}
        </View>
      </View>

      <View style={{ gap: 8, alignItems: 'flex-end' }}>
        <Segmented value={status} onChange={(st) => app.setStatus(obra.id, st)} options={STATUS_OPTS} />
        <Pressable onPress={() => app.removeFromBacklog(obra.id)} accessibilityRole="button">
          <Text style={s.remove}>Remover da lista</Text>
        </Pressable>
      </View>
    </Card>
  );
}

/* ───────── Sugestão inteligente por tempo livre ───────── */
const PRESETS = [15, 30, 45, 60, 90, 120, 180];

function SugestaoModal({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const app = useApp();
  const go = useGo();
  const [minutos, setMinutos] = useState(45);
  const [custom, setCustom] = useState('');

  const candidatos = useMemo(
    () =>
      app.backlog
        .map((i) => app.obraById(i.obraId))
        .filter((o): o is CatalogObra => !!o)
        .map((o) => ({ id: o.id, obra: o, ...parteConsumivel(o) })),
    [app.backlog, app.obraById],
  );

  const escolhidos = useMemo(() => melhorCombinacao(candidatos, minutos), [candidatos, minutos]);
  const usado = escolhidos.reduce((a, x) => a + x.minutos, 0);

  return (
    <ModalSheet
      visible={visible}
      onClose={onClose}
      width={560}
      title="Sugestão por tempo livre"
      subtitle="Informe quanto tempo você tem e veja a melhor combinação do seu Para Depois."
      footer={<Btn variant="ghost" label="Fechar" onPress={onClose} />}>
      <View style={{ gap: 10 }}>
        <Text style={s.small}>QUANTO TEMPO VOCÊ TEM?</Text>
        <View style={s.chips}>
          {PRESETS.map((p) => (
            <Chip key={p} label={p < 60 ? `${p} min` : formatDuracao(p)} active={minutos === p && !custom} onPress={() => { setMinutos(p); setCustom(''); }} />
          ))}
        </View>
        <Field
          label="Ou digite em minutos"
          value={custom}
          keyboardType="number-pad"
          placeholder="ex.: 75"
          onChangeText={(t) => {
            const v = t.replace(/\D/g, '').slice(0, 4);
            setCustom(v);
            if (v) setMinutos(Math.min(1440, parseInt(v, 10)));
          }}
        />
      </View>

      {escolhidos.length === 0 ? (
        <EmptyState glyph="⏱" title="Nada cabe nesse tempo" text="Nenhum item do seu Para Depois (ou episódio) cabe em tempo tão curto. Tente aumentar o tempo ou adicione itens curtos, como músicas e jogos casuais." />
      ) : (
        <View style={{ gap: 10 }}>
          <Text style={s.small}>MELHOR COMBINAÇÃO · {formatDuracao(usado)} DE {formatDuracao(minutos)}</Text>
          {escolhidos.map((x) => (
            <Card key={x.id} pad={12} style={s.sugRow}>
              <View style={{ flex: 1, gap: 4 }}>
                <Text style={s.itemTitle} numberOfLines={2}>{x.obra.titulo}</Text>
                <View style={s.badges}>
                  <CategoriaBadge categoria={x.obra.categoria} />
                  <Text style={s.meta}>{x.rotulo} · {formatDuracao(x.minutos)}</Text>
                </View>
              </View>
              <Btn size="sm" variant="soft" label="Começar" onPress={() => { app.setStatus(x.obra.id, 'andamento'); onClose(); go.push(`/imersao/${x.obra.id}`); }} />
            </Card>
          ))}
          <Text style={s.meta}>
            {minutos - usado > 0 ? `Sobram ${formatDuracao(minutos - usado)} de folga.` : 'Aproveitamento total do seu tempo.'}
          </Text>
        </View>
      )}
    </ModalSheet>
  );
}

const s = StyleSheet.create({
  stats: { flexDirection: 'row', flexWrap: 'wrap', gap: 20 },
  hours: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  hoursRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  hoursValue: { color: c.foreground, fontSize: 16, fontWeight: '700', minWidth: 44, textAlign: 'center' },
  small: { color: c.accent, fontSize: 11, letterSpacing: 2.4, fontFamily: 'monospace' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  itemRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 14 },
  mini: { width: 52, height: 52, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  itemTitle: { color: c.foreground, fontSize: 15, fontWeight: '600' },
  meta: { color: c.mutedForeground, fontSize: 12 },
  badges: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 10 },
  remove: { color: c.mutedForeground, fontSize: 12, fontWeight: '600' },
  doneRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  sugRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
});

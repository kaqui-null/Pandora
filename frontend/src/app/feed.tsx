import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { CATEGORIAS, CATEGORIA_LABEL } from '@/features/app/catalog';
import { useApp } from '@/features/app/store';
import { CategoriaBadge } from '@/features/home/components/CategoriaBadge';
import { formatNota } from '@/features/home/backlog';
import { categoriaInfo } from '@/features/home/theme';
import { useViewportWidth } from '@/features/home/useViewportWidth';
import { useGo } from '@/lib/nav';
import { Avatar, Btn, Card, Chip, EmptyState, Field, FollowButton, SectionTitle, Segmented, c } from '@/ui/kit';
import { Page } from '@/ui/Page';

const ACAO = { avaliou: 'avaliou', concluiu: 'concluiu', adicionou: 'adicionou ao Para Depois', comentou: 'comentou em' } as const;
const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

export default function FeedScreen() {
  const app = useApp();
  const go = useGo();
  const width = useViewportWidth();
  const [escopo, setEscopo] = useState<'todos' | 'seguindo'>('todos');
  const wide = width >= 960;

  const lista = useMemo(
    () =>
      app.activities.filter((a) => {
        if (escopo === 'todos') return true;
        return a.userId === app.me?.id || app.following.includes(a.userId);
      }),
    [app.activities, app.following, app.me, escopo],
  );

  const sugestoes = app.users.filter((u) => u.id !== app.me?.id && !app.following.includes(u.id) && u.role !== 'admin');
  const seguindo = app.users.filter((u) => app.following.includes(u.id));

  return (
    <Page
      eyebrow="COMUNIDADE"
      title="Feed de atividades"
      subtitle="Veja o que as pessoas que você segue estão assistindo, jogando, lendo e ouvindo."
      right={<Btn variant="outline" icon="✉" label="Mensagens" onPress={() => go.push('/mensagens')} />}>
      <BuscaGlobal />

      <View style={[s.cols, wide && { flexDirection: 'row', alignItems: 'flex-start' }]}>
        <View style={{ flex: 2, gap: 14, minWidth: 280 }}>
          <View style={s.rowBetween}>
            <SectionTitle>Atividade recente</SectionTitle>
            <Segmented
              value={escopo}
              onChange={setEscopo}
              options={[
                { key: 'todos', label: 'Todos' },
                { key: 'seguindo', label: 'Seguindo' },
              ]}
            />
          </View>

          {lista.length === 0 ? (
            <Card>
              <EmptyState glyph="✦" title="Nada por aqui ainda" text={app.me ? 'Siga mais pessoas para ver o que elas estão consumindo.' : 'Entre para seguir pessoas e montar seu feed.'}>
                {!app.me ? <Btn label="Entrar" onPress={() => go.push('/login')} /> : null}
              </EmptyState>
            </Card>
          ) : (
            lista.map((a) => {
              const u = app.userById(a.userId);
              const obra = app.obraById(a.obraId);
              if (!obra) return null;
              const cor = categoriaInfo[obra.categoria];
              return (
                <Card key={a.id} pad={16} style={s.item}>
                  <Avatar nome={u?.nome ?? '?'} color={u?.avatarColor} uri={u?.avatarUri} size={42} />
                  <View style={{ flex: 1, gap: 6 }}>
                    <Text style={s.text}>
                      <Text style={s.user}>@{u?.usuario ?? 'usuário'}</Text> {ACAO[a.acao]}{' '}
                      <Text style={s.obra} onPress={() => go.push(`/obra/${obra.id}`)} accessibilityRole="link">
                        {obra.titulo}
                      </Text>
                    </Text>
                    <View style={s.meta}>
                      <CategoriaBadge categoria={obra.categoria} />
                      {a.nota !== undefined ? <Text style={s.nota}>★ {formatNota(a.nota)}</Text> : null}
                      <Text style={s.quando}>{a.quando}</Text>
                    </View>
                  </View>
                  <Pressable accessibilityRole="button" accessibilityLabel={`Abrir ${obra.titulo}`} onPress={() => go.push(`/obra/${obra.id}`)} style={[s.tile, { backgroundColor: `${cor.color}26` }]}>
                    <Text style={{ color: cor.color, fontSize: 22 }}>{cor.glyph}</Text>
                  </Pressable>
                </Card>
              );
            })
          )}
        </View>

        <View style={{ flex: 1, gap: 14, minWidth: 260 }}>
          <SectionTitle>Quem seguir</SectionTitle>
          <Card pad={16} style={{ gap: 14 }}>
            {sugestoes.length === 0 ? (
              <Text style={s.quando}>Você já segue todo mundo por aqui.</Text>
            ) : (
              sugestoes.slice(0, 5).map((u) => <PessoaRow key={u.id} id={u.id} />)
            )}
          </Card>

          {app.me ? (
            <>
              <SectionTitle>Seguindo ({seguindo.length})</SectionTitle>
              <Card pad={16} style={{ gap: 14 }}>
                {seguindo.length === 0 ? <Text style={s.quando}>Você ainda não segue ninguém.</Text> : seguindo.map((u) => <PessoaRow key={u.id} id={u.id} />)}
              </Card>
            </>
          ) : null}
        </View>
      </View>
    </Page>
  );
}

function PessoaRow({ id }: { id: string }) {
  const { userById } = useApp();
  const u = userById(id);
  if (!u) return null;
  return (
    <View style={s.pessoa}>
      <Avatar nome={u.nome} color={u.avatarColor} uri={u.avatarUri} size={38} />
      <View style={{ flex: 1 }}>
        <Text style={s.user} numberOfLines={1}>@{u.usuario}</Text>
        <Text style={s.quando} numberOfLines={1}>{u.seguidores} seguidores</Text>
      </View>
      <FollowButton userId={u.id} />
    </View>
  );
}

/* ───────── Barra de busca global ───────── */
function BuscaGlobal() {
  const { catalog } = useApp();
  const go = useGo();
  const [q, setQ] = useState('');
  const nq = norm(q.trim());
  const achados = useMemo(
    () => (nq.length < 2 ? [] : catalog.filter((o) => norm(`${o.titulo} ${o.autor}`).includes(nq)).slice(0, 5)),
    [catalog, nq],
  );

  return (
    <Card style={{ gap: 14 }}>
      <Field
        value={q}
        onChangeText={setQ}
        placeholder="Busca global: obras, autores, estúdios…"
        returnKeyType="search"
        onSubmitEditing={() => go.push(`/catalogo?q=${encodeURIComponent(q.trim())}`)}
        right={<Text style={{ color: c.mutedForeground }}>⌕</Text>}
      />

      {achados.length > 0 ? (
        <View style={{ gap: 4 }}>
          {achados.map((o) => (
            <Pressable key={o.id} accessibilityRole="link" onPress={() => go.push(`/obra/${o.id}`)} style={s.sugestao}>
              <Text style={{ color: categoriaInfo[o.categoria].color }}>{categoriaInfo[o.categoria].glyph}</Text>
              <Text style={s.sugTitulo} numberOfLines={1}>{o.titulo}</Text>
              <Text style={s.quando}>{o.autor}</Text>
            </Pressable>
          ))}
          <Pressable onPress={() => go.push(`/catalogo?q=${encodeURIComponent(q.trim())}`)} style={s.sugestao}>
            <Text style={{ color: c.primary, fontWeight: '600' }}>Ver todos os resultados no catálogo →</Text>
          </Pressable>
        </View>
      ) : null}

      <View style={s.chips}>
        <Text style={s.label}>FILTRAR POR TIPO</Text>
        {CATEGORIAS.map((cat) => (
          <Chip key={cat} label={`${categoriaInfo[cat].glyph} ${CATEGORIA_LABEL[cat]}`} color={categoriaInfo[cat].color} onPress={() => go.push(`/catalogo?tipo=${cat}`)} />
        ))}
        <Chip label="Mais filtros (gênero, ano, autor)" onPress={() => go.push('/catalogo')} />
      </View>
    </Card>
  );
}

const s = StyleSheet.create({
  cols: { gap: 24 },
  rowBetween: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  item: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  text: { color: c.foreground, fontSize: 14, lineHeight: 21 },
  user: { color: c.accent, fontWeight: '600', fontSize: 14 },
  obra: { color: c.foreground, fontWeight: '700' },
  meta: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 10 },
  nota: { color: c.primary, fontSize: 12 },
  quando: { color: c.mutedForeground, fontSize: 12 },
  tile: { width: 46, height: 46, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  pessoa: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  sugestao: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 9, paddingHorizontal: 8, borderRadius: 10 },
  sugTitulo: { color: c.foreground, fontSize: 14, fontWeight: '600', flex: 1 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 },
  label: { color: c.accent, fontSize: 11, letterSpacing: 2.4, fontFamily: 'monospace', marginRight: 4 },
});

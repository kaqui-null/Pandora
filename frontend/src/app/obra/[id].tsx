import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { CATEGORIA_LABEL, universoDaObra, verboConcluir } from '@/features/app/catalog';
import { ReportModal, type ReportTargetRef } from '@/features/app/ReportModal';
import { useApp } from '@/features/app/store';
import type { Comment } from '@/features/app/types';
import { duracaoMinutos, formatDuracao, formatNota } from '@/features/home/backlog';
import { CategoriaBadge } from '@/features/home/components/CategoriaBadge';
import { ObraCover } from '@/features/home/components/ObraCard';
import { categoriaInfo, withAlpha } from '@/features/home/theme';
import { useViewportWidth } from '@/features/home/useViewportWidth';
import { useGo } from '@/lib/nav';
import { Avatar, Btn, Card, Divider, EmptyState, Field, ModalSheet, RatingInput, SectionTitle, Stars, c } from '@/ui/kit';
import { Page } from '@/ui/Page';

export default function ObraScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const app = useApp();
  const go = useGo();
  const width = useViewportWidth();
  const obra = app.obraById(String(id));

  const [avaliar, setAvaliar] = useState(false);
  const [denuncia, setDenuncia] = useState<ReportTargetRef | null>(null);

  if (!obra) {
    return (
      <Page back>
        <Card>
          <EmptyState glyph="∅" title="Obra não encontrada" text="Ela pode ter sido removida do catálogo.">
            <Btn label="Ir ao catálogo" onPress={() => go.push('/catalogo')} />
          </EmptyState>
        </Card>
      </Page>
    );
  }

  const { media, total } = app.mediaObra(obra.id);
  const universo = universoDaObra(obra.id);
  const cor = categoriaInfo[obra.categoria].color;
  const naLista = app.backlog.find((i) => i.obraId === obra.id);
  const concluida = app.diario.some((d) => d.obraId === obra.id);
  const minha = app.me ? app.reviews.find((r) => r.obraId === obra.id && r.userId === app.me!.id) : undefined;
  const outras = app.reviews.filter((r) => r.obraId === obra.id && r.userId !== app.me?.id && !r.oculto);
  const wide = width >= 820;

  const exigeLogin = (fn: () => void) => (app.me ? fn() : go.push('/login'));

  return (
    <Page back>
      {/* ───── cabeçalho da obra ───── */}
      <View style={[s.top, wide && { flexDirection: 'row' }]}>
        <View style={{ width: wide ? 220 : 160 }}>
          <ObraCover obra={obra} />
        </View>

        <View style={{ flex: 1, gap: 12, minWidth: 260 }}>
          <View style={s.badges}>
            <CategoriaBadge categoria={obra.categoria} />
            <Text style={s.meta}>{obra.ano}</Text>
            {obra.generos.map((g) => (
              <Text key={g} style={s.tag}>{g}</Text>
            ))}
          </View>
          <Text style={s.title}>{obra.titulo}</Text>
          <Text style={s.meta}>{CATEGORIA_LABEL[obra.categoria]} · {obra.autor} · {formatDuracao(duracaoMinutos(obra))}</Text>

          <View style={s.ratingRow}>
            <Text style={[s.nota, { color: cor }]}>{formatNota(media)}</Text>
            <View style={{ gap: 2 }}>
              <Stars value={media} size={18} />
              <Text style={s.meta}>{total} {total === 1 ? 'resenha' : 'resenhas'} da comunidade</Text>
            </View>
          </View>

          <Text style={s.sinopse}>{obra.sinopse}</Text>

          <View style={s.actions}>
            <Btn icon="★" label={minha ? 'Editar minha avaliação' : 'Avaliar'} onPress={() => exigeLogin(() => setAvaliar(true))} />
            {concluida ? (
              <Btn variant="soft" icon="✓" label="No seu diário" onPress={() => go.push('/backlog')} />
            ) : naLista ? (
              <Btn variant="soft" icon="◔" label="No Para Depois" onPress={() => go.push('/backlog')} />
            ) : (
              <Btn variant="outline" icon="+" label="Para Depois" onPress={() => exigeLogin(() => app.addToBacklog(obra.id))} />
            )}
            {!concluida ? (
              <Btn variant="outline" icon="✓" label={`${verboConcluir(obra.categoria)}`} onPress={() => exigeLogin(() => app.setStatus(obra.id, 'concluido'))} />
            ) : null}
          </View>

          <View style={s.actions}>
            {universo ? <Btn size="sm" variant="ghost" icon="⌬" label={`Universo ${universo.nome}`} onPress={() => go.push(`/universo/${obra.id}`)} /> : null}
            <Btn size="sm" variant="ghost" icon="◐" label="Modo Imersão" onPress={() => go.push(`/imersao/${obra.id}`)} />
          </View>
        </View>
      </View>

      <Divider />

      {/* ───── resenhas ───── */}
      <View style={{ gap: 14 }}>
        <SectionTitle>Resenhas</SectionTitle>

        {minha ? (
          <Card style={{ gap: 10, borderColor: withAlpha(c.primary, 0.4) }}>
            <View style={s.reviewHead}>
              <Avatar nome={app.me!.nome} color={app.me!.avatarColor} uri={app.me!.avatarUri} size={36} />
              <View style={{ flex: 1 }}>
                <Text style={s.user}>Sua avaliação</Text>
                <Text style={s.meta}>{minha.quando}</Text>
              </View>
              <Text style={[s.nota2, { color: cor }]}>{formatNota(minha.nota)}</Text>
            </View>
            {minha.texto ? <Text style={s.body}>{minha.texto}</Text> : <Text style={s.meta}>Sem texto de resenha.</Text>}
            <View style={s.actions}>
              <Btn size="sm" variant="outline" label="Editar" onPress={() => setAvaliar(true)} />
              <Btn size="sm" variant="danger" label="Remover" onPress={() => app.removeReview(obra.id)} />
            </View>
          </Card>
        ) : null}

        {outras.length === 0 && !minha ? (
          <Card><EmptyState glyph="❝" title="Ainda não há resenhas" text="Seja a primeira pessoa a avaliar esta obra." /></Card>
        ) : null}

        {outras.map((r) => {
          const u = app.userById(r.userId);
          return (
            <Card key={r.id} style={{ gap: 10 }}>
              <View style={s.reviewHead}>
                <Avatar nome={u?.nome ?? '?'} color={u?.avatarColor} uri={u?.avatarUri} size={36} />
                <View style={{ flex: 1 }}>
                  <Text style={s.user}>@{u?.usuario ?? 'usuário removido'}</Text>
                  <Text style={s.meta}>{r.quando}</Text>
                </View>
                <Text style={[s.nota2, { color: cor }]}>{formatNota(r.nota)}</Text>
              </View>
              <Text style={s.body}>{r.texto}</Text>
              <Pressable accessibilityRole="button" onPress={() => exigeLogin(() => setDenuncia({ alvo: 'review', alvoId: r.id, obraId: obra.id }))} style={{ alignSelf: 'flex-start' }}>
                <Text style={s.report}>⚑ Denunciar</Text>
              </Pressable>
            </Card>
          );
        })}
      </View>

      <Divider />

      {/* ───── comentários aninhados ───── */}
      <Comentarios obraId={obra.id} onReport={(commentId) => exigeLogin(() => setDenuncia({ alvo: 'comment', alvoId: commentId, obraId: obra.id }))} />

      <AvaliacaoModal
        visible={avaliar}
        onClose={() => setAvaliar(false)}
        titulo={obra.titulo}
        inicial={minha}
        onSave={(n, t) => {
          app.saveReview(obra.id, n, t);
          setAvaliar(false);
        }}
      />
      <ReportModal target={denuncia} onClose={() => setDenuncia(null)} />
    </Page>
  );
}

/* ───────── Modal de avaliação ───────── */
function AvaliacaoModal({
  visible,
  onClose,
  titulo,
  inicial,
  onSave,
}: {
  visible: boolean;
  onClose: () => void;
  titulo: string;
  inicial?: { nota: number; texto: string };
  onSave: (nota: number, texto: string) => void;
}) {
  const [nota, setNota] = useState(inicial?.nota ?? 4);
  const [texto, setTexto] = useState(inicial?.texto ?? '');
  const [sincronizado, setSincronizado] = useState(visible);

  // reinicia os campos sempre que o modal abre
  if (visible !== sincronizado) {
    setSincronizado(visible);
    if (visible) {
      setNota(inicial?.nota ?? 4);
      setTexto(inicial?.texto ?? '');
    }
  }

  return (
    <ModalSheet
      visible={visible}
      onClose={onClose}
      title={inicial ? 'Editar avaliação' : 'Avaliar obra'}
      subtitle={`${titulo} · nota de 0,0 a 5,0`}
      footer={
        <>
          <Btn variant="ghost" label="Cancelar" onPress={onClose} />
          <Btn label="Salvar avaliação" onPress={() => onSave(nota, texto.trim())} />
        </>
      }>
      <RatingInput value={nota} onChange={setNota} />
      <Field label="Resenha (opcional)" value={texto} onChangeText={setTexto} placeholder="O que você achou? Evite spoilers ou avise antes." multiline />
      <Text style={s.meta}>Você pode ter apenas uma avaliação por obra, mas pode editá-la ou removê-la quando quiser.</Text>
    </ModalSheet>
  );
}

/* ───────── Comentários em múltiplos níveis ───────── */
function Comentarios({ obraId, onReport }: { obraId: string; onReport: (id: string) => void }) {
  const app = useApp();
  const go = useGo();
  const [texto, setTexto] = useState('');
  const todos = app.comments.filter((cm) => cm.obraId === obraId);
  const raiz = todos.filter((cm) => cm.parentId === null);

  const publicar = () => {
    if (!app.me) return go.push('/login');
    if (!texto.trim()) return;
    app.addComment(obraId, texto, null);
    setTexto('');
  };

  return (
    <View style={{ gap: 14 }}>
      <SectionTitle>Comentários ({todos.filter((x) => !x.excluido && !x.oculto).length})</SectionTitle>

      <Card style={{ gap: 12 }}>
        <Field value={texto} onChangeText={setTexto} placeholder={app.me ? 'Participe da conversa…' : 'Entre para comentar'} multiline editable={!!app.me} />
        <Btn size="sm" label={app.me ? 'Comentar' : 'Entrar para comentar'} onPress={publicar} disabled={!!app.me && !texto.trim()} />
      </Card>

      {raiz.length === 0 ? (
        <Card><EmptyState glyph="💬" title="Sem comentários ainda" text="Comece a discussão sobre esta obra." /></Card>
      ) : (
        <View style={{ gap: 14 }}>
          {raiz.map((cm) => (
            <CommentNode key={cm.id} cm={cm} todos={todos} depth={0} onReport={onReport} />
          ))}
        </View>
      )}
    </View>
  );
}

function CommentNode({ cm, todos, depth, onReport }: { cm: Comment; todos: Comment[]; depth: number; onReport: (id: string) => void }) {
  const app = useApp();
  const go = useGo();
  const [responder, setResponder] = useState(false);
  const [resp, setResp] = useState('');
  const [aberto, setAberto] = useState(true);
  const filhos = todos.filter((x) => x.parentId === cm.id);
  const u = app.userById(cm.userId);
  const curtiu = !!app.me && cm.curtidas.includes(app.me.id);
  const podeExcluir = !!app.me && (app.me.id === cm.userId || app.me.role === 'admin');
  const meu = app.me?.id === cm.userId;
  const apagado = cm.excluido || cm.oculto;

  const enviarResposta = () => {
    if (!resp.trim()) return;
    app.addComment(cm.obraId, resp, cm.id);
    setResp('');
    setResponder(false);
  };

  return (
    <View style={[depth > 0 && s.nested]}>
      <View style={{ gap: 8 }}>
        <View style={s.reviewHead}>
          <Avatar nome={apagado ? '?' : (u?.nome ?? '?')} color={apagado ? c.mutedForeground : u?.avatarColor} uri={apagado ? undefined : u?.avatarUri} size={30} />
          <Text style={s.user}>{apagado ? '—' : `@${u?.usuario ?? 'usuário removido'}`}</Text>
          <Text style={s.meta}>{cm.quando}</Text>
        </View>

        {cm.excluido ? (
          <Text style={s.deleted}>Comentário excluído.</Text>
        ) : cm.oculto ? (
          <Text style={s.deleted}>Conteúdo ocultado pela moderação.</Text>
        ) : (
          <Text style={s.body}>{cm.texto}</Text>
        )}

        {!apagado ? (
          <View style={s.cmActions}>
            <Pressable onPress={() => (app.me ? app.toggleLike(cm.id) : go.push('/login'))} accessibilityRole="button">
              <Text style={[s.cmAct, curtiu && { color: c.primary }]}>{curtiu ? '♥' : '♡'} {cm.curtidas.length}</Text>
            </Pressable>
            <Pressable onPress={() => (app.me ? setResponder((r) => !r) : go.push('/login'))} accessibilityRole="button">
              <Text style={s.cmAct}>↳ Responder</Text>
            </Pressable>
            {filhos.length > 0 ? (
              <Pressable onPress={() => setAberto((a) => !a)} accessibilityRole="button">
                <Text style={s.cmAct}>{aberto ? `Ocultar respostas (${filhos.length})` : `Mostrar respostas (${filhos.length})`}</Text>
              </Pressable>
            ) : null}
            {podeExcluir ? (
              <Pressable onPress={() => app.deleteComment(cm.id)} accessibilityRole="button">
                <Text style={s.cmAct}>Excluir</Text>
              </Pressable>
            ) : null}
            {!meu ? (
              <Pressable onPress={() => onReport(cm.id)} accessibilityRole="button">
                <Text style={s.report}>⚑ Denunciar</Text>
              </Pressable>
            ) : null}
          </View>
        ) : null}

        {responder ? (
          <View style={{ gap: 8 }}>
            <Field value={resp} onChangeText={setResp} placeholder={`Responder a @${u?.usuario ?? ''}`} multiline />
            <View style={s.actions}>
              <Btn size="sm" label="Enviar resposta" onPress={enviarResposta} disabled={!resp.trim()} />
              <Btn size="sm" variant="ghost" label="Cancelar" onPress={() => setResponder(false)} />
            </View>
          </View>
        ) : null}
      </View>

      {aberto && filhos.length > 0 ? (
        <View style={{ gap: 14, marginTop: 12 }}>
          {filhos.map((f) => (
            <CommentNode key={f.id} cm={f} todos={todos} depth={depth + 1} onReport={onReport} />
          ))}
        </View>
      ) : null}
    </View>
  );
}

const s = StyleSheet.create({
  top: { gap: 22 },
  badges: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 10 },
  title: { color: c.foreground, fontSize: 34, fontWeight: '700', lineHeight: 40 },
  meta: { color: c.mutedForeground, fontSize: 13 },
  tag: { color: c.mutedForeground, fontSize: 12, borderWidth: 1, borderColor: c.border, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 2 },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  nota: { fontSize: 44, fontWeight: '700' },
  nota2: { fontSize: 22, fontWeight: '700' },
  sinopse: { color: c.foreground, fontSize: 15, lineHeight: 23, opacity: 0.9, maxWidth: 680 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  reviewHead: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  user: { color: c.foreground, fontSize: 14, fontWeight: '600' },
  body: { color: c.foreground, fontSize: 14, lineHeight: 21, opacity: 0.92 },
  deleted: { color: c.mutedForeground, fontSize: 13, fontStyle: 'italic' },
  report: { color: c.mutedForeground, fontSize: 12, fontWeight: '600' },
  cmActions: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 16 },
  cmAct: { color: c.mutedForeground, fontSize: 12, fontWeight: '600' },
  nested: { marginLeft: 14, paddingLeft: 14, borderLeftWidth: 1, borderLeftColor: c.border },
});

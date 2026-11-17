import { useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { useApp } from '@/features/app/store';
import type { Conversation } from '@/features/app/types';
import { categoriaInfo, withAlpha } from '@/features/home/theme';
import { useViewportWidth } from '@/features/home/useViewportWidth';
import { useGo } from '@/lib/nav';
import { Avatar, Btn, Card, Chip, EmptyState, Field, ModalSheet, RequireAuth, c } from '@/ui/kit';
import { Page } from '@/ui/Page';

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

export default function MensagensScreen() {
  return (
    <Page eyebrow="CONVERSAS" title="Mensagens" subtitle="Converse em particular ou em grupo e compartilhe obras da plataforma dentro da conversa.">
      <RequireAuth text="Entre para trocar mensagens com outras pessoas.">
        <Chat />
      </RequireAuth>
    </Page>
  );
}

function Chat() {
  const app = useApp();
  const width = useViewportWidth();
  const wide = width >= 900;
  const [sel, setSel] = useState<string | null>(null);
  const [nova, setNova] = useState(false);

  const minhas = app.conversations.filter((cv) => app.me && cv.membros.includes(app.me.id)); // privacidade: só participantes
  const atual = minhas.find((cv) => cv.id === sel) ?? (wide ? minhas[0] : undefined);

  const mostrarLista = wide || !atual;
  const mostrarThread = wide || !!atual;

  return (
    <View style={[s.wrap, wide && { flexDirection: 'row' }]}>
      {mostrarLista ? (
        <Card pad={0} style={[s.list, wide && { width: 330 }]}>
          <View style={s.listHead}>
            <Text style={s.h}>Conversas</Text>
            <Btn size="sm" variant="soft" label="+ Nova" onPress={() => setNova(true)} />
          </View>
          <ScrollView>
            {minhas.length === 0 ? (
              <EmptyState glyph="✉" title="Nenhuma conversa" text="Comece uma conversa privada ou crie um grupo." />
            ) : (
              minhas.map((cv) => <ConversaRow key={cv.id} cv={cv} ativo={atual?.id === cv.id} onPress={() => setSel(cv.id)} />)
            )}
          </ScrollView>
        </Card>
      ) : null}

      {mostrarThread ? (
        atual ? (
          <Thread key={atual.id} cv={atual} onBack={wide ? undefined : () => setSel(null)} onLeft={() => setSel(null)} />
        ) : (
          <Card style={{ flex: 1, justifyContent: 'center' }}>
            <EmptyState glyph="✉" title="Selecione uma conversa" text="Ou crie uma nova para começar." />
          </Card>
        )
      ) : null}

      <NovaConversaModal visible={nova} onClose={() => setNova(false)} onCreated={(id) => { setSel(id); setNova(false); }} />
    </View>
  );
}

function useNomeConversa() {
  const { me, userById } = useApp();
  return (cv: Conversation) => {
    if (cv.tipo === 'grupo') return cv.nome ?? 'Grupo';
    const outro = userById(cv.membros.find((m) => m !== me?.id) ?? '');
    return outro ? `@${outro.usuario}` : 'Conversa';
  };
}

function ConversaRow({ cv, ativo, onPress }: { cv: Conversation; ativo: boolean; onPress: () => void }) {
  const app = useApp();
  const nome = useNomeConversa()(cv);
  const ultima = [...app.messages].reverse().find((m) => m.convId === cv.id);
  const outro = cv.tipo === 'privado' ? app.userById(cv.membros.find((m) => m !== app.me?.id) ?? '') : undefined;
  const previa = !ultima ? 'Sem mensagens' : ultima.apagada ? 'Mensagem apagada' : ultima.anexoObraId ? '📎 Obra compartilhada' : ultima.texto;
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={[s.row, ativo && { backgroundColor: withAlpha(c.primary, 0.09) }]}>
      {cv.tipo === 'grupo' ? (
        <View style={s.groupAvatar}><Text style={{ color: c.accent, fontSize: 16 }}>◎</Text></View>
      ) : (
        <Avatar nome={outro?.nome ?? '?'} color={outro?.avatarColor} uri={outro?.avatarUri} size={42} />
      )}
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={s.nome} numberOfLines={1}>{nome}</Text>
        <Text style={s.previa} numberOfLines={1}>{previa}</Text>
      </View>
      {ultima ? <Text style={s.hora}>{ultima.hora}</Text> : null}
    </Pressable>
  );
}

function Thread({ cv, onBack, onLeft }: { cv: Conversation; onBack?: () => void; onLeft: () => void }) {
  const app = useApp();
  const go = useGo();
  const nome = useNomeConversa()(cv);
  const [texto, setTexto] = useState('');
  const [compartilhar, setCompartilhar] = useState(false);
  const [sair, setSair] = useState(false);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const scroll = useRef<any>(null);
  const msgs = app.messages.filter((m) => m.convId === cv.id);

  const enviar = () => {
    if (!texto.trim()) return;
    app.sendMessage(cv.id, texto);
    setTexto('');
  };

  return (
    <Card pad={0} style={s.thread}>
      <View style={s.threadHead}>
        {onBack ? <Pressable onPress={onBack} accessibilityLabel="Voltar às conversas"><Text style={{ color: c.mutedForeground, fontSize: 20 }}>←</Text></Pressable> : null}
        <View style={{ flex: 1 }}>
          <Text style={s.h} numberOfLines={1}>{nome}</Text>
          {cv.tipo === 'grupo' ? (
            <Text style={s.previa} numberOfLines={1}>{cv.membros.map((m) => `@${app.userById(m)?.usuario ?? '?'}`).join(', ')}</Text>
          ) : (
            <Text style={s.previa}>Conversa privada</Text>
          )}
        </View>
        {cv.tipo === 'grupo' ? <Btn size="sm" variant="ghost" label="Sair do grupo" onPress={() => setSair(true)} /> : null}
      </View>

      <ScrollView ref={scroll} style={{ flex: 1 }} contentContainerStyle={{ padding: 16, gap: 10 }} onContentSizeChange={() => scroll.current?.scrollToEnd({ animated: false })}>
        {msgs.length === 0 ? <EmptyState glyph="✉" title="Sem mensagens" text="Diga olá!" /> : null}
        {msgs.map((m) => {
          const meu = m.autorId === app.me?.id;
          const autor = app.userById(m.autorId);
          const anexo = m.anexoObraId ? app.obraById(m.anexoObraId) : undefined;
          return (
            <View key={m.id} style={[s.bubbleWrap, meu ? { alignItems: 'flex-end' } : { alignItems: 'flex-start' }]}>
              {!meu && cv.tipo === 'grupo' ? <Text style={s.autor}>@{autor?.usuario ?? '?'}</Text> : null}
              <View style={[s.bubble, meu ? s.mine : s.theirs, m.apagada && { opacity: 0.6 }]}>
                {m.apagada ? (
                  <Text style={s.deleted}>Mensagem apagada</Text>
                ) : (
                  <>
                    {m.texto ? <Text style={s.msg}>{m.texto}</Text> : null}
                    {anexo ? (
                      <Pressable accessibilityRole="link" onPress={() => go.push(`/obra/${anexo.id}`)} style={s.anexo}>
                        <Text style={{ color: categoriaInfo[anexo.categoria].color, fontSize: 20 }}>{categoriaInfo[anexo.categoria].glyph}</Text>
                        <View style={{ flex: 1 }}>
                          <Text style={s.anexoTitulo} numberOfLines={1}>{anexo.titulo}</Text>
                          <Text style={s.previa}>{anexo.autor}</Text>
                        </View>
                        <Text style={{ color: c.primary, fontSize: 12, fontWeight: '600' }}>Abrir</Text>
                      </Pressable>
                    ) : null}
                  </>
                )}
              </View>
              <View style={s.under}>
                <Text style={s.hora}>{m.hora}</Text>
                {meu && !m.apagada ? (
                  <Pressable onPress={() => app.deleteMessage(m.id)} accessibilityRole="button"><Text style={s.hora}>· Apagar</Text></Pressable>
                ) : null}
              </View>
            </View>
          );
        })}
      </ScrollView>

      <View style={s.composer}>
        <Pressable accessibilityRole="button" accessibilityLabel="Compartilhar obra" onPress={() => setCompartilhar(true)} style={s.attach}>
          <Text style={{ color: c.primary, fontSize: 18 }}>＋</Text>
        </Pressable>
        <TextInput
          value={texto}
          onChangeText={setTexto}
          placeholder="Escreva uma mensagem…"
          placeholderTextColor="#5E6B79"
          onSubmitEditing={enviar}
          returnKeyType="send"
          style={[s.input, { outlineStyle: 'none' } as object]}
        />
        <Btn size="sm" label="Enviar" onPress={enviar} disabled={!texto.trim()} />
      </View>

      <ShareModal visible={compartilhar} onClose={() => setCompartilhar(false)} onPick={(obraId) => { app.sendMessage(cv.id, '', obraId); setCompartilhar(false); }} />

      <ModalSheet visible={sair} onClose={() => setSair(false)} title="Sair do grupo?" subtitle="Você deixa de receber mensagens e não verá mais a conversa."
        footer={<><Btn variant="ghost" label="Cancelar" onPress={() => setSair(false)} /><Btn variant="danger" label="Sair do grupo" onPress={() => { app.leaveGroup(cv.id); setSair(false); onLeft(); }} /></>}>
        <Text style={s.previa}>As mensagens que você enviou continuam visíveis para os outros participantes, a menos que você as apague antes.</Text>
      </ModalSheet>
    </Card>
  );
}

/* ───────── Compartilhar conteúdo da plataforma ───────── */
function ShareModal({ visible, onClose, onPick }: { visible: boolean; onClose: () => void; onPick: (obraId: string) => void }) {
  const { catalog } = useApp();
  const [q, setQ] = useState('');
  const lista = useMemo(() => {
    const nq = norm(q.trim());
    return catalog.filter((o) => !nq || norm(`${o.titulo} ${o.autor}`).includes(nq)).slice(0, 8);
  }, [catalog, q]);
  return (
    <ModalSheet visible={visible} onClose={onClose} title="Compartilhar obra" subtitle="Escolha uma obra para enviar na conversa.">
      <Field value={q} onChangeText={setQ} placeholder="Buscar obra…" />
      <View style={{ gap: 6 }}>
        {lista.map((o) => (
          <Pressable key={o.id} accessibilityRole="button" onPress={() => onPick(o.id)} style={s.row}>
            <Text style={{ color: categoriaInfo[o.categoria].color, fontSize: 20 }}>{categoriaInfo[o.categoria].glyph}</Text>
            <View style={{ flex: 1 }}>
              <Text style={s.nome} numberOfLines={1}>{o.titulo}</Text>
              <Text style={s.previa}>{o.autor}</Text>
            </View>
          </Pressable>
        ))}
      </View>
    </ModalSheet>
  );
}

/* ───────── Nova conversa (privada ou em grupo) ───────── */
function NovaConversaModal({ visible, onClose, onCreated }: { visible: boolean; onClose: () => void; onCreated: (id: string) => void }) {
  const app = useApp();
  const [sel, setSel] = useState<string[]>([]);
  const [nome, setNome] = useState('');
  const pessoas = app.users.filter((u) => u.id !== app.me?.id);
  const grupo = sel.length >= 2;

  const criar = () => {
    if (!sel.length) return;
    const id = app.createConversation(sel, nome);
    setSel([]);
    setNome('');
    onCreated(id);
  };

  return (
    <ModalSheet
      visible={visible}
      onClose={onClose}
      title="Nova conversa"
      subtitle="Escolha uma pessoa para conversa privada, ou duas ou mais para criar um grupo."
      footer={<><Btn variant="ghost" label="Cancelar" onPress={onClose} /><Btn label={grupo ? 'Criar grupo' : 'Iniciar conversa'} onPress={criar} disabled={!sel.length} /></>}>
      <View style={s.chipsWrap}>
        {pessoas.map((u) => (
          <Chip key={u.id} label={`@${u.usuario}`} active={sel.includes(u.id)} onPress={() => setSel((l) => (l.includes(u.id) ? l.filter((x) => x !== u.id) : [...l, u.id]))} />
        ))}
      </View>
      {grupo ? <Field label="Nome do grupo" value={nome} onChangeText={setNome} placeholder="ex.: Maratona de fim de semana" /> : null}
    </ModalSheet>
  );
}

const s = StyleSheet.create({
  wrap: { gap: 16, height: 600 },
  list: { flex: 1, overflow: 'hidden' },
  listHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, borderBottomWidth: 1, borderBottomColor: c.border },
  h: { color: c.foreground, fontSize: 17, fontWeight: '700' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 12 },
  groupAvatar: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center', backgroundColor: withAlpha(c.accent, 0.15), borderWidth: 1, borderColor: withAlpha(c.accent, 0.5) },
  nome: { color: c.foreground, fontSize: 14, fontWeight: '600' },
  previa: { color: c.mutedForeground, fontSize: 12 },
  hora: { color: c.mutedForeground, fontSize: 11 },
  thread: { flex: 2, overflow: 'hidden' },
  threadHead: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16, borderBottomWidth: 1, borderBottomColor: c.border },
  bubbleWrap: { gap: 3 },
  autor: { color: c.accent, fontSize: 11, fontWeight: '600', marginLeft: 6 },
  bubble: { maxWidth: '82%', borderRadius: 16, paddingHorizontal: 14, paddingVertical: 10, gap: 8 },
  mine: { backgroundColor: withAlpha(c.primary, 0.16), borderWidth: 1, borderColor: withAlpha(c.primary, 0.35), borderBottomRightRadius: 4 },
  theirs: { backgroundColor: c.raised, borderWidth: 1, borderColor: c.border, borderBottomLeftRadius: 4 },
  msg: { color: c.foreground, fontSize: 14, lineHeight: 20 },
  deleted: { color: c.mutedForeground, fontSize: 13, fontStyle: 'italic' },
  anexo: { flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 12, borderWidth: 1, borderColor: c.border, backgroundColor: 'rgba(5,9,17,0.5)', padding: 10, minWidth: 220 },
  anexoTitulo: { color: c.foreground, fontSize: 13, fontWeight: '600' },
  under: { flexDirection: 'row', gap: 6, marginHorizontal: 6 },
  composer: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, borderTopWidth: 1, borderTopColor: c.border },
  attach: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: c.border },
  input: { flex: 1, color: c.foreground, fontSize: 14, backgroundColor: c.surface, borderRadius: 999, borderWidth: 1, borderColor: c.border, paddingHorizontal: 16, paddingVertical: 10 },
  chipsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});

import { useMemo, useState } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';

import { CATEGORIAS, CATEGORIA_LABEL, GENEROS, slug, universoDaObra, type CatalogObra } from '@/features/app/catalog';
import { useApp } from '@/features/app/store';
import type { Report } from '@/features/app/types';
import { duracaoMinutos, formatDuracao, formatNota, type Categoria } from '@/features/home/backlog';
import { CategoriaBadge } from '@/features/home/components/CategoriaBadge';
import { categoriaInfo, withAlpha } from '@/features/home/theme';
import { useGo } from '@/lib/nav';
import { Avatar, BarRow, Btn, Card, Chip, Divider, EmptyState, Field, ModalSheet, RequireAuth, SectionTitle, Segmented, Stat, c } from '@/ui/kit';
import { Page } from '@/ui/Page';

type Aba = 'perfil' | 'relatorios' | 'moderacao' | 'midias';
const CORES = ['#F5AE4B', '#49B8B8', '#E97AB2', '#65C86B', '#F66D67', '#7EA8F5', '#B78BF5', '#C9A27A'];

export default function PerfilScreen() {
  return (
    <Page eyebrow="MINHA CONTA" title="Perfil">
      <RequireAuth text="Entre para ver e editar seu perfil, seus relatórios e estatísticas.">
        <Conteudo />
      </RequireAuth>
    </Page>
  );
}

function Conteudo() {
  const app = useApp();
  const go = useGo();
  const me = app.me;
  const [aba, setAba] = useState<Aba>('perfil');
  const [visaoUsuario, setVisaoUsuario] = useState(false);
  if (!me) return null;

  const admin = me.role === 'admin' && !visaoUsuario;
  const abas: { key: Aba; label: string }[] = [
    { key: 'perfil', label: 'Meu perfil' },
    { key: 'relatorios', label: 'Relatórios' },
    ...(admin ? [{ key: 'moderacao' as Aba, label: 'Moderação' }, { key: 'midias' as Aba, label: 'Gestão de mídias' }] : []),
  ];
  const abaAtiva = abas.some((a) => a.key === aba) ? aba : 'perfil';
  const pendentes = app.reports.filter((r) => r.status === 'pendente').length;

  return (
    <>
      <Card style={s.head}>
        <Avatar nome={me.nome} color={me.avatarColor} uri={me.avatarUri} size={84} />
        <View style={{ flex: 1, minWidth: 220, gap: 6 }}>
          <View style={s.row}>
            <Text style={s.nome}>{me.nome}</Text>
            {me.role === 'admin' ? <Text style={s.role}>{admin ? 'ADMINISTRADOR' : 'ADMIN · VISÃO DE USUÁRIO'}</Text> : null}
          </View>
          <Text style={s.user}>@{me.usuario}</Text>
          <Text style={s.bio}>{me.bio || 'Adicione uma bio para se apresentar à comunidade.'}</Text>
        </View>
        <View style={s.stats}>
          <Stat label="SEGUINDO" value={String(app.following.length)} />
          <Stat label="SEGUIDORES" value={String(me.seguidores)} />
          <Stat label="AVALIAÇÕES" value={String(app.reviews.filter((r) => r.userId === me.id).length)} />
          <Stat label="CONCLUÍDAS" value={String(app.diario.length)} />
        </View>
      </Card>

      <View style={s.tabsRow}>
        <Segmented value={abaAtiva} onChange={setAba} options={abas} />
        <View style={s.row}>
          {me.role === 'admin' ? (
            <Chip label={visaoUsuario ? 'Voltar à visão de admin' : 'Ver como usuário'} onPress={() => setVisaoUsuario((v) => !v)} />
          ) : null}
          <Btn size="sm" variant="outline" label="Sair" onPress={() => { app.logout(); go.replace('/'); }} />
        </View>
      </View>

      {admin && pendentes > 0 && abaAtiva !== 'moderacao' ? (
        <Card pad={14} onPress={() => setAba('moderacao')} style={{ borderColor: withAlpha(c.danger, 0.5) }}>
          <Text style={{ color: c.danger, fontWeight: '600' }}>⚑ {pendentes} {pendentes === 1 ? 'denúncia aguardando' : 'denúncias aguardando'} análise. Abrir fila de moderação →</Text>
        </Card>
      ) : null}

      {abaAtiva === 'perfil' && <EditarPerfil />}
      {abaAtiva === 'relatorios' && <Relatorios />}
      {abaAtiva === 'moderacao' && admin && <Moderacao />}
      {abaAtiva === 'midias' && admin && <GestaoMidias />}
    </>
  );
}

/* ───────── Edição de dados do perfil, bio e foto ───────── */
function escolherFotoWeb(onPick: (uri: string) => void, onErro: (m: string) => void) {
  if (Platform.OS !== 'web' || typeof document === 'undefined') return;
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = 'image/*';
  input.onchange = () => {
    const f = input.files?.[0];
    if (!f) return;
    if (f.size > 2_000_000) return onErro('A imagem deve ter no máximo 2 MB.');
    const r = new FileReader();
    r.onload = () => onPick(String(r.result));
    r.readAsDataURL(f);
  };
  input.click();
}

function EditarPerfil() {
  const app = useApp();
  const go = useGo();
  const me = app.me!;
  const [nome, setNome] = useState(me.nome);
  const [usuario, setUsuario] = useState(me.usuario);
  const [bio, setBio] = useState(me.bio);
  const [cor, setCor] = useState(me.avatarColor);
  const [foto, setFoto] = useState<string | undefined>(me.avatarUri);
  const [erros, setErros] = useState<Record<string, string>>({});
  const [excluir, setExcluir] = useState(false);
  const [conf, setConf] = useState('');

  const alterado = nome !== me.nome || usuario !== me.usuario || bio !== me.bio || cor !== me.avatarColor || foto !== me.avatarUri;

  const salvar = () => {
    const e: Record<string, string> = {};
    if (nome.trim().length < 2) e.nome = 'Informe seu nome.';
    if (!/^[a-z0-9._]{3,20}$/i.test(usuario.trim())) e.usuario = '3 a 20 caracteres: letras, números, ponto ou _.';
    setErros(e);
    if (Object.keys(e).length) return;
    const r = app.updateProfile({ nome: nome.trim(), usuario: usuario.trim(), bio: bio.trim(), avatarColor: cor, avatarUri: foto });
    if (!r.ok) setErros({ [r.campo ?? 'usuario']: r.erro });
  };

  return (
    <View style={{ gap: 20 }}>
      <Card style={{ gap: 18 }}>
        <SectionTitle>Dados do perfil</SectionTitle>

        <View style={s.row}>
          <Avatar nome={nome || me.nome} color={cor} uri={foto} size={72} />
          <View style={{ gap: 10, flex: 1, minWidth: 220 }}>
            <Text style={s.label}>FOTO E COR DO AVATAR</Text>
            <View style={s.row}>
              {Platform.OS === 'web' ? (
                <>
                  <Btn size="sm" variant="soft" label="Enviar foto" onPress={() => escolherFotoWeb(setFoto, (m) => app.notify(m, 'erro'))} />
                  {foto ? <Btn size="sm" variant="ghost" label="Remover foto" onPress={() => setFoto(undefined)} /> : null}
                </>
              ) : (
                <Text style={s.mut}>O envio de foto fica disponível na versão web.</Text>
              )}
            </View>
            <View style={s.row}>
              {CORES.map((k) => (
                <Chip key={k} label="●" color={k} active={cor === k} onPress={() => setCor(k)} />
              ))}
            </View>
          </View>
        </View>

        <Field label="Nome" value={nome} onChangeText={(t) => { setNome(t); setErros((e) => ({ ...e, nome: '' })); }} error={erros.nome} />
        <Field label="Nome de usuário" value={usuario} onChangeText={(t) => { setUsuario(t); setErros((e) => ({ ...e, usuario: '' })); }} autoCapitalize="none" error={erros.usuario} />
        <Field label="Bio" value={bio} onChangeText={(t) => setBio(t.slice(0, 160))} multiline placeholder="Conte um pouco sobre o que você gosta de consumir." hint={`${bio.length}/160`} />
        <Field label="E-mail" value={me.email} editable={false} hint="O e-mail não pode ser alterado nesta versão." />

        <View style={s.row}>
          <Btn label="Salvar alterações" onPress={salvar} disabled={!alterado} />
          {alterado ? <Btn variant="ghost" label="Descartar" onPress={() => { setNome(me.nome); setUsuario(me.usuario); setBio(me.bio); setCor(me.avatarColor); setFoto(me.avatarUri); setErros({}); }} /> : null}
        </View>
      </Card>

      <Card style={{ gap: 12, borderColor: withAlpha(c.danger, 0.3) }}>
        <SectionTitle>Privacidade e dados (LGPD)</SectionTitle>
        <Text style={s.mut}>Você pode excluir sua conta quando quiser. Suas avaliações e comentários deixam de aparecer publicamente e seus dados pessoais são removidos.</Text>
        <Btn variant="danger" label="Excluir minha conta" onPress={() => setExcluir(true)} />
      </Card>

      <ModalSheet
        visible={excluir}
        onClose={() => { setExcluir(false); setConf(''); }}
        title="Excluir conta"
        subtitle="Esta ação não pode ser desfeita."
        footer={<><Btn variant="ghost" label="Cancelar" onPress={() => { setExcluir(false); setConf(''); }} /><Btn variant="danger" label="Excluir definitivamente" disabled={conf.trim().toLowerCase() !== 'excluir'} onPress={() => { app.deleteAccount(); go.replace('/'); }} /></>}>
        <Text style={s.mut}>Digite <Text style={{ color: c.foreground, fontWeight: '700' }}>excluir</Text> para confirmar.</Text>
        <Field value={conf} onChangeText={setConf} placeholder="excluir" autoCapitalize="none" />
      </ModalSheet>
    </View>
  );
}

/* ───────── Relatórios pessoais e estatísticas ───────── */
type Periodo = 'tudo' | '180' | '30';
const corte = (dias: number) => {
  const d = new Date();
  d.setDate(d.getDate() - dias);
  return d.toISOString().slice(0, 10);
};
const top = (mapa: Record<string, number>, n = 3) => Object.entries(mapa).sort((a, b) => b[1] - a[1]).slice(0, n);

function Relatorios() {
  const app = useApp();
  const me = app.me!;
  const [periodo, setPeriodo] = useState<Periodo>('tudo');
  const [horasSemana, setHorasSemana] = useState(8);

  const diario = useMemo(
    () => app.diario.filter((d) => periodo === 'tudo' || d.em >= corte(parseInt(periodo, 10))).sort((a, b) => (a.em < b.em ? 1 : -1)),
    [app.diario, periodo],
  );

  /* REL01 */
  const porCategoria = CATEGORIAS.map((cat) => ({ cat, qtd: diario.filter((d) => app.obraById(d.obraId)?.categoria === cat).length })).filter((x) => x.qtd > 0);
  const maxCat = Math.max(1, ...porCategoria.map((x) => x.qtd));

  /* REL02 */
  const notas = useMemo(() => {
    const mapa: Record<string, number> = {};
    app.diario.forEach((d) => d.nota !== undefined && (mapa[d.obraId] = d.nota));
    app.reviews.filter((r) => r.userId === me.id).forEach((r) => (mapa[r.obraId] = r.nota));
    return mapa;
  }, [app.diario, app.reviews, me.id]);
  const valores = Object.values(notas);
  const faixas = [0, 1, 2, 3, 4].map((i) => ({ label: `${i},0 a ${i === 4 ? '5,0' : `${i},9`}`, qtd: valores.filter((v) => (i === 4 ? v >= 4 : v >= i && v < i + 1)).length }));
  const maxFaixa = Math.max(1, ...faixas.map((f) => f.qtd));
  const minhaMedia = valores.length ? valores.reduce((a, b) => a + b, 0) / valores.length : 0;
  const ids = Object.keys(notas);
  const mediaComunidade = ids.length ? ids.reduce((a, id) => a + app.mediaObra(id).media, 0) / ids.length : 0;

  /* REL03 */
  const itens = app.backlog.map((i) => app.obraById(i.obraId)).filter((o): o is CatalogObra => !!o);
  const totalMin = itens.reduce((a, o) => a + duracaoMinutos(o), 0);
  const backCat = CATEGORIAS.map((cat) => ({ cat, min: itens.filter((o) => o.categoria === cat).reduce((a, o) => a + duracaoMinutos(o), 0) })).filter((x) => x.min > 0);
  const maxBack = Math.max(1, ...backCat.map((x) => x.min));
  const semanas = totalMin / 60 / Math.max(1, horasSemana);

  /* REL05 */
  const ano = String(new Date().getFullYear());
  const doAno = app.diario.filter((d) => d.em.startsWith(ano));
  const horasAno = doAno.reduce((a, d) => a + duracaoMinutos(app.obraById(d.obraId) ?? ({ categoria: 'filme' } as CatalogObra)), 0);
  const generos: Record<string, number> = {};
  const universos: Record<string, number> = {};
  [...doAno.map((d) => d.obraId), ...itens.map((o) => o.id)].forEach((id, idx) => {
    const o = app.obraById(id);
    if (idx < doAno.length) o?.generos.forEach((g) => (generos[g] = (generos[g] ?? 0) + 1));
    const u = universoDaObra(id);
    if (u) universos[u.nome] = (universos[u.nome] ?? 0) + 1;
  });

  return (
    <View style={{ gap: 22 }}>
      <Card style={{ gap: 16 }}>
        <View style={s.between}>
          <SectionTitle>Diário de consumo</SectionTitle>
          <Segmented value={periodo} onChange={setPeriodo} options={[{ key: 'tudo', label: 'Tudo' }, { key: '180', label: '6 meses' }, { key: '30', label: '30 dias' }]} />
        </View>
        {diario.length === 0 ? (
          <EmptyState glyph="✓" title="Nenhuma obra concluída neste período" text="Marque obras como concluídas para montar seu diário." />
        ) : (
          <>
            <View style={{ gap: 12 }}>
              {porCategoria.map((x) => (
                <BarRow key={x.cat} label={`${categoriaInfo[x.cat].glyph} ${CATEGORIA_LABEL[x.cat]}`} value={x.qtd} max={maxCat} color={categoriaInfo[x.cat].color} suffix={`${x.qtd} ${x.qtd === 1 ? 'obra' : 'obras'}`} />
              ))}
            </View>
            <Divider />
            {diario.slice(0, 8).map((d) => {
              const o = app.obraById(d.obraId);
              if (!o) return null;
              return (
                <View key={d.obraId} style={s.logRow}>
                  <Text style={s.data}>{d.em.split('-').reverse().join('/')}</Text>
                  <Text style={s.logTitulo} numberOfLines={1}>{o.titulo}</Text>
                  <CategoriaBadge categoria={o.categoria} />
                  {d.nota !== undefined ? <Text style={s.nota}>★ {formatNota(d.nota)}</Text> : null}
                </View>
              );
            })}
          </>
        )}
      </Card>

      <Card style={{ gap: 16 }}>
        <SectionTitle>Distribuição das suas notas</SectionTitle>
        {valores.length === 0 ? (
          <Text style={s.mut}>Avalie obras para ver sua distribuição de notas.</Text>
        ) : (
          <>
            <View style={s.statsRow}>
              <Stat label="SUA MÉDIA" value={formatNota(minhaMedia)} />
              <Stat label="MÉDIA DA COMUNIDADE (MESMAS OBRAS)" value={formatNota(mediaComunidade)} color={c.accent} sub={minhaMedia > mediaComunidade + 0.05 ? 'Você avalia acima da comunidade.' : minhaMedia < mediaComunidade - 0.05 ? 'Você avalia abaixo da comunidade.' : 'Você avalia em linha com a comunidade.'} />
            </View>
            <View style={{ gap: 12 }}>
              {faixas.map((f) => (
                <BarRow key={f.label} label={f.label} value={f.qtd} max={maxFaixa} suffix={String(f.qtd)} />
              ))}
            </View>
          </>
        )}
      </Card>

      <Card style={{ gap: 16 }}>
        <View style={s.between}>
          <SectionTitle>Carga horária do backlog</SectionTitle>
          <View style={s.row}>
            <Btn size="sm" variant="outline" label="−" onPress={() => setHorasSemana((h) => Math.max(1, h - 1))} />
            <Text style={s.horas}>{horasSemana} h/sem</Text>
            <Btn size="sm" variant="outline" label="+" onPress={() => setHorasSemana((h) => Math.min(60, h + 1))} />
          </View>
        </View>
        {itens.length === 0 ? (
          <Text style={s.mut}>Sua lista Para Depois está vazia.</Text>
        ) : (
          <>
            <View style={s.statsRow}>
              <Stat label="TOTAL NA LISTA" value={formatDuracao(totalMin)} />
              <Stat label="TEMPO PARA ZERAR" value={semanas < 1 ? '< 1 semana' : `${Math.ceil(semanas)} semanas`} color={c.accent} />
            </View>
            <View style={{ gap: 12 }}>
              {backCat.map((x) => (
                <BarRow key={x.cat} label={`${categoriaInfo[x.cat].glyph} ${CATEGORIA_LABEL[x.cat]}`} value={x.min} max={maxBack} color={categoriaInfo[x.cat].color} suffix={formatDuracao(x.min)} />
              ))}
            </View>
          </>
        )}
      </Card>

      <Card style={{ gap: 16 }}>
        <SectionTitle>Resumo de {ano}</SectionTitle>
        <View style={s.statsRow}>
          <Stat label="HORAS CONSUMIDAS" value={formatDuracao(horasAno)} />
          <Stat label="OBRAS CONCLUÍDAS" value={String(doAno.length)} color={c.accent} />
        </View>
        <View style={s.cols}>
          <View style={{ flex: 1, minWidth: 200, gap: 8 }}>
            <Text style={s.label}>GÊNEROS FAVORITOS</Text>
            {top(generos).length === 0 ? <Text style={s.mut}>Sem dados ainda.</Text> : top(generos).map(([g, n]) => <Text key={g} style={s.item}>{g} <Text style={s.mut}>({n})</Text></Text>)}
          </View>
          <View style={{ flex: 1, minWidth: 200, gap: 8 }}>
            <Text style={s.label}>UNIVERSOS MAIS EXPLORADOS</Text>
            {top(universos).length === 0 ? <Text style={s.mut}>Sem dados ainda.</Text> : top(universos).map(([u, n]) => <Text key={u} style={s.item}>{u} <Text style={s.mut}>({n})</Text></Text>)}
          </View>
        </View>
      </Card>
    </View>
  );
}

/* ───────── Moderação: fila de denúncias (admin) ───────── */
function Moderacao() {
  const app = useApp();
  const pendentes = app.reports.filter((r) => r.status === 'pendente');
  const tratadas = app.reports.filter((r) => r.status !== 'pendente');

  const conteudo = (r: Report) => {
    if (r.alvo === 'review') {
      const rv = app.reviews.find((x) => x.id === r.alvoId);
      return rv ? { autor: app.userById(rv.userId)?.usuario, texto: rv.texto } : null;
    }
    const cm = app.comments.find((x) => x.id === r.alvoId);
    return cm ? { autor: app.userById(cm.userId)?.usuario, texto: cm.texto } : null;
  };

  return (
    <View style={{ gap: 20 }}>
      <Card style={s.statsRow}>
        <Stat label="DENÚNCIAS RECEBIDAS" value={String(app.reports.length)} />
        <Stat label="PENDENTES" value={String(pendentes.length)} color={c.danger} />
        <Stat label="TRATADAS" value={String(tratadas.length)} color={c.success} />
      </Card>

      <SectionTitle>Fila de denúncias</SectionTitle>
      {pendentes.length === 0 ? (
        <Card><EmptyState glyph="✓" title="Fila vazia" text="Nenhuma denúncia aguardando análise." /></Card>
      ) : (
        pendentes.map((r) => {
          const ct = conteudo(r);
          const obra = app.obraById(r.obraId);
          return (
            <Card key={r.id} style={{ gap: 12 }}>
              <View style={s.row}>
                <Text style={s.motivo}>⚑ {r.motivo}</Text>
                <Text style={s.mut}>{r.alvo === 'review' ? 'Resenha' : 'Comentário'} · {obra?.titulo ?? 'obra removida'} · {r.quando}</Text>
              </View>
              <Text style={s.mut}>Denunciado por @{app.userById(r.denuncianteId)?.usuario ?? '?'}{r.detalhe ? `: “${r.detalhe}”` : ''}</Text>
              <View style={s.quote}>
                <Text style={s.user}>@{ct?.autor ?? 'usuário'}</Text>
                <Text style={s.bio}>{ct?.texto ?? 'Conteúdo já removido.'}</Text>
              </View>
              <View style={s.row}>
                <Btn size="sm" variant="soft" label="Ocultar" onPress={() => app.resolveReport(r.id, 'ocultar')} />
                <Btn size="sm" variant="danger" label="Remover" onPress={() => app.resolveReport(r.id, 'remover')} />
                <Btn size="sm" variant="ghost" label="Dispensar" onPress={() => app.resolveReport(r.id, 'dispensar')} />
              </View>
            </Card>
          );
        })
      )}

      {tratadas.length > 0 ? (
        <>
          <SectionTitle>Histórico</SectionTitle>
          <Card pad={16} style={{ gap: 10 }}>
            {tratadas.map((r) => (
              <View key={r.id} style={s.logRow}>
                <Text style={s.item} numberOfLines={1}>{r.motivo}</Text>
                <Text style={s.mut}>{r.alvo === 'review' ? 'Resenha' : 'Comentário'}</Text>
                <Text style={[s.status, { color: r.status === 'dispensado' ? c.mutedForeground : c.primary }]}>{r.status.toUpperCase()}</Text>
              </View>
            ))}
          </Card>
        </>
      ) : null}
    </View>
  );
}

/* ───────── Gestão de mídias (admin): cadastrar, editar e remover obras ───────── */
function GestaoMidias() {
  const app = useApp();
  const [q, setQ] = useState('');
  const [edit, setEdit] = useState<CatalogObra | 'novo' | null>(null);
  const lista = app.catalog.filter((o) => !q.trim() || o.titulo.toLowerCase().includes(q.trim().toLowerCase()));

  return (
    <View style={{ gap: 16 }}>
      <View style={s.between}>
        <SectionTitle>Catálogo ({app.catalog.length})</SectionTitle>
        <Btn icon="+" label="Nova mídia" onPress={() => setEdit('novo')} />
      </View>
      <Field value={q} onChangeText={setQ} placeholder="Filtrar por título…" />
      <Card pad={0}>
        {lista.map((o, i) => (
          <View key={o.id} style={[s.mediaRow, i > 0 && { borderTopWidth: 1, borderTopColor: c.border }]}>
            <Text style={{ color: categoriaInfo[o.categoria].color, fontSize: 18 }}>{categoriaInfo[o.categoria].glyph}</Text>
            <View style={{ flex: 1, minWidth: 160 }}>
              <Text style={s.item} numberOfLines={1}>{o.titulo}</Text>
              <Text style={s.mut} numberOfLines={1}>{CATEGORIA_LABEL[o.categoria]} · {o.ano} · {o.autor}</Text>
            </View>
            <Btn size="sm" variant="outline" label="Editar" onPress={() => setEdit(o)} />
            <Btn size="sm" variant="danger" label="Remover" onPress={() => app.removeObra(o.id)} />
          </View>
        ))}
        {lista.length === 0 ? <EmptyState glyph="⌕" title="Nenhuma obra encontrada" /> : null}
      </Card>

      <ObraForm alvo={edit} onClose={() => setEdit(null)} />
    </View>
  );
}

function ObraForm({ alvo, onClose }: { alvo: CatalogObra | 'novo' | null; onClose: () => void }) {
  const app = useApp();
  const existente = alvo && alvo !== 'novo' ? alvo : null;
  const [titulo, setTitulo] = useState('');
  const [categoria, setCategoria] = useState<Categoria>('filme');
  const [ano, setAno] = useState('');
  const [generos, setGeneros] = useState('');
  const [autor, setAutor] = useState('');
  const [sinopse, setSinopse] = useState('');
  const [minutos, setMinutos] = useState('');
  const [eps, setEps] = useState('');
  const [palavras, setPalavras] = useState('');
  const [erro, setErro] = useState('');
  const [chave, setChave] = useState<string | null>(null);

  // carrega os campos quando o modal abre para uma obra (ou para "novo")
  const k = alvo === null ? null : alvo === 'novo' ? 'novo' : alvo.id;
  if (k !== chave) {
    setChave(k);
    if (alvo) {
      const o = existente;
      setTitulo(o?.titulo ?? '');
      setCategoria(o?.categoria ?? 'filme');
      setAno(o ? String(o.ano) : '');
      setGeneros(o?.generos.join(', ') ?? '');
      setAutor(o?.autor ?? '');
      setSinopse(o?.sinopse ?? '');
      setMinutos(o?.minutos ? String(o.minutos) : o?.episodios?.length ? String(o.episodios[0]) : '');
      setEps(o?.episodios ? String(o.episodios.length) : '');
      setPalavras(o?.palavras ? String(o.palavras) : '');
      setErro('');
    }
  }

  const salvar = () => {
    const a = parseInt(ano, 10);
    const m = parseInt(minutos, 10);
    const e = parseInt(eps, 10);
    const p = parseInt(palavras, 10);
    if (titulo.trim().length < 2) return setErro('Informe o título.');
    if (Number.isNaN(a) || a < 1800 || a > 2100) return setErro('Informe um ano válido.');
    if (!autor.trim()) return setErro('Informe o autor ou estúdio.');
    if (categoria === 'livro' && !(p > 0)) return setErro('Informe a quantidade de palavras (RN07: 200 palavras por minuto).');
    if (categoria === 'serie' && !(e > 0 && m > 0)) return setErro('Informe o número de episódios e a duração média.');
    if (['filme', 'jogo', 'musica'].includes(categoria) && !(m > 0)) return setErro('Informe a duração em minutos.');

    const base: CatalogObra = {
      id: existente?.id ?? `${slug(titulo)}-${Date.now().toString(36).slice(-4)}`,
      titulo: titulo.trim(),
      categoria,
      nota: existente?.nota ?? 3.5,
      ano: a,
      generos: generos.split(',').map((g) => g.trim()).filter(Boolean),
      autor: autor.trim(),
      sinopse: sinopse.trim() || 'Sem sinopse cadastrada.',
      tema: existente?.tema,
      ...(categoria === 'livro' ? { palavras: p } : categoria === 'serie' ? { episodios: Array.from({ length: e }, () => m) } : { minutos: m }),
    };
    if (existente) app.updateObra(base);
    else app.addObra(base);
    onClose();
  };

  return (
    <ModalSheet
      visible={!!alvo}
      onClose={onClose}
      width={600}
      title={existente ? 'Editar obra' : 'Nova mídia'}
      subtitle="Somente administradores podem cadastrar, editar ou remover obras (RN11)."
      footer={<><Btn variant="ghost" label="Cancelar" onPress={onClose} /><Btn label={existente ? 'Salvar' : 'Cadastrar'} onPress={salvar} /></>}>
      <Field label="Título" value={titulo} onChangeText={setTitulo} />
      <View style={{ gap: 8 }}>
        <Text style={s.label}>CATEGORIA</Text>
        <View style={s.row}>
          {CATEGORIAS.map((cat) => <Chip key={cat} label={CATEGORIA_LABEL[cat]} color={categoriaInfo[cat].color} active={categoria === cat} onPress={() => setCategoria(cat)} />)}
        </View>
      </View>
      <Field label="Ano" value={ano} onChangeText={(t) => setAno(t.replace(/\D/g, '').slice(0, 4))} keyboardType="number-pad" />
      <Field label="Autor / estúdio" value={autor} onChangeText={setAutor} />
      <Field label="Gêneros (separados por vírgula)" value={generos} onChangeText={setGeneros} placeholder={GENEROS.slice(0, 3).join(', ')} />
      {categoria === 'livro' ? (
        <Field label="Palavras" value={palavras} onChangeText={(t) => setPalavras(t.replace(/\D/g, ''))} keyboardType="number-pad" hint="A duração é calculada com leitura de 200 palavras por minuto." />
      ) : categoria === 'serie' ? (
        <View style={s.row}>
          <View style={{ flex: 1, minWidth: 140 }}><Field label="Episódios" value={eps} onChangeText={(t) => setEps(t.replace(/\D/g, ''))} keyboardType="number-pad" /></View>
          <View style={{ flex: 1, minWidth: 140 }}><Field label="Minutos por episódio" value={minutos} onChangeText={(t) => setMinutos(t.replace(/\D/g, ''))} keyboardType="number-pad" /></View>
        </View>
      ) : (
        <Field label={categoria === 'jogo' ? 'Minutos (campanha principal)' : 'Duração em minutos'} value={minutos} onChangeText={(t) => setMinutos(t.replace(/\D/g, ''))} keyboardType="number-pad" />
      )}
      <Field label="Sinopse" value={sinopse} onChangeText={setSinopse} multiline />
      {erro ? <Text style={{ color: c.danger, fontSize: 13 }}>{erro}</Text> : null}
    </ModalSheet>
  );
}

const s = StyleSheet.create({
  head: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 20 },
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 10 },
  between: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  nome: { color: c.foreground, fontSize: 24, fontWeight: '700' },
  user: { color: c.accent, fontSize: 14, fontWeight: '600' },
  bio: { color: c.mutedForeground, fontSize: 14, lineHeight: 20 },
  role: { color: c.primary, fontSize: 10, letterSpacing: 2, fontFamily: 'monospace', borderWidth: 1, borderColor: withAlpha(c.primary, 0.5), borderRadius: 999, paddingHorizontal: 10, paddingVertical: 3 },
  stats: { flexDirection: 'row', flexWrap: 'wrap', gap: 22 },
  tabsRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  label: { color: c.accent, fontSize: 11, letterSpacing: 2.4, fontFamily: 'monospace' },
  mut: { color: c.mutedForeground, fontSize: 13, lineHeight: 19 },
  item: { color: c.foreground, fontSize: 14, fontWeight: '600' },
  nota: { color: c.primary, fontSize: 12 },
  data: { color: c.mutedForeground, fontSize: 12, width: 78 },
  logRow: { flexDirection: 'row', alignItems: 'center', gap: 12, flexWrap: 'wrap' },
  logTitulo: { color: c.foreground, fontSize: 14, flex: 1, minWidth: 140 },
  statsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 24 },
  cols: { flexDirection: 'row', flexWrap: 'wrap', gap: 24 },
  horas: { color: c.foreground, fontSize: 14, fontWeight: '700', minWidth: 70, textAlign: 'center' },
  motivo: { color: c.danger, fontSize: 14, fontWeight: '700' },
  quote: { borderLeftWidth: 2, borderLeftColor: withAlpha(c.danger, 0.5), paddingLeft: 12, gap: 4 },
  status: { fontSize: 10, letterSpacing: 2, fontFamily: 'monospace' },
  mediaRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 12, padding: 14 },
});

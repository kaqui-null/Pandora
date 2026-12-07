import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { isEmail, useApp, CODIGO_RECUPERACAO } from '@/features/app/store';
import { useGo } from '@/lib/nav';
import { Btn, Card, Divider, Field, Segmented, StrengthMeter, c, senhaForca } from '@/ui/kit';
import { Page } from '@/ui/Page';
import { withAlpha } from '@/features/home/theme';

type Mode = 'entrar' | 'criar' | 'recuperar';

export default function LoginScreen() {
  const app = useApp();
  const go = useGo();
  const [mode, setMode] = useState<Mode>('entrar');

  if (app.me) {
    return (
      <Page maxWidth={480}>
        <Card>
          <Text style={s.h}>Você já está conectado</Text>
          <Text style={s.p}>Conectado como @{app.me.usuario}.</Text>
          <View style={s.row}>
            <Btn label="Ir para o perfil" onPress={() => go.replace('/perfil')} />
            <Btn label="Sair" variant="outline" onPress={app.logout} />
          </View>
        </Card>
      </Page>
    );
  }

  return (
    <Page maxWidth={480}>
      <View style={{ alignItems: 'center', gap: 6 }}>
        <Text style={s.glyph}>◎</Text>
        <Text style={s.brand}>PANDORA</Text>
        <Text style={s.p}>Todas as suas mídias, em uma só órbita.</Text>
      </View>

      <Card pad={24} style={{ gap: 18 }}>
        {mode !== 'recuperar' ? (
          <View style={{ alignItems: 'center' }}>
            <Segmented
              value={mode}
              onChange={setMode}
              options={[
                { key: 'entrar', label: 'Entrar' },
                { key: 'criar', label: 'Criar conta' },
              ]}
            />
          </View>
        ) : null}

        {mode === 'entrar' && <EntrarForm onForgot={() => setMode('recuperar')} onDone={() => go.back()} />}
        {mode === 'criar' && <CadastroForm onDone={() => go.replace('/perfil')} />}
        {mode === 'recuperar' && <Recuperar onBack={() => setMode('entrar')} />}
      </Card>

      {mode !== 'recuperar' ? (
        <Card pad={18} style={{ gap: 12 }}>
          <Text style={s.small}>CONTAS DE DEMONSTRAÇÃO</Text>
          <View style={s.row}>
            <Btn size="sm" variant="soft" label="Entrar como usuário" onPress={() => { app.loginDemo('usuario'); go.back(); }} />
            <Btn size="sm" variant="soft" label="Entrar como administrador" onPress={() => { app.loginDemo('admin'); go.back(); }} />
          </View>
          <Text style={s.hint}>
            demo@pandora.app / pandora123 · admin@pandora.app / admin1234
          </Text>
        </Card>
      ) : null}
    </Page>
  );
}

/* ───────── Entrar ───────── */
function EntrarForm({ onForgot, onDone }: { onForgot: () => void; onDone: () => void }) {
  const { login } = useApp();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const [ver, setVer] = useState(false);

  const enviar = async () => {
    if (!isEmail(email)) return setErro('Informe um e-mail válido.');
    if (!senha) return setErro('Informe sua senha.');
    setErro('');
    const r = await login(email, senha);
    if (r.ok) onDone();
    else setErro(r.erro);
  };

  return (
    <View style={{ gap: 14 }}>
      <Field label="E-mail" value={email} onChangeText={(t) => { setEmail(t); setErro(''); }} placeholder="voce@exemplo.com" autoCapitalize="none" keyboardType="email-address" />
      <Field
        label="Senha"
        value={senha}
        onChangeText={(t) => { setSenha(t); setErro(''); }}
        placeholder="Sua senha"
        secureTextEntry={!ver}
        onSubmitEditing={enviar}
        error={erro}
        right={
          <Pressable onPress={() => setVer((v) => !v)} accessibilityLabel={ver ? 'Ocultar senha' : 'Mostrar senha'}>
            <Text style={s.eye}>{ver ? 'Ocultar' : 'Mostrar'}</Text>
          </Pressable>
        }
      />
      <Btn full label="Entrar" onPress={enviar} />
      <Pressable onPress={onForgot} accessibilityRole="link" style={{ alignSelf: 'center' }}>
        <Text style={s.link}>Esqueci minha senha</Text>
      </Pressable>
    </View>
  );
}

/* ───────── Cadastro ───────── */
function CadastroForm({ onDone }: { onDone: () => void }) {
  const { register } = useApp();
  const [f, setF] = useState({ nome: '', usuario: '', email: '', senha: '', conf: '' });
  const [aceite, setAceite] = useState(false);
  const [erros, setErros] = useState<Record<string, string>>({});
  const set = (k: keyof typeof f) => (v: string) => {
    setF((x) => ({ ...x, [k]: v }));
    setErros((e) => ({ ...e, [k]: '' }));
  };

  const enviar = async () => {
    const e: Record<string, string> = {};
    if (f.nome.trim().length < 2) e.nome = 'Informe seu nome.';
    if (!/^[a-z0-9._]{3,20}$/i.test(f.usuario.trim())) e.usuario = '3 a 20 caracteres: letras, números, ponto ou _.';
    if (!isEmail(f.email)) e.email = 'Informe um e-mail válido.';
    if (senhaForca(f.senha) < 2 || f.senha.length < 8) e.senha = 'Mínimo de 8 caracteres, misturando letras e números.';
    if (f.conf !== f.senha) e.conf = 'As senhas não conferem.';
    if (!aceite) e.aceite = 'É necessário aceitar os termos para criar a conta.';
    setErros(e);
    if (Object.keys(e).length) return;
    const r = await register({ nome: f.nome, usuario: f.usuario, email: f.email, senha: f.senha });
    if (r.ok) onDone();
    else setErros({ [r.campo ?? 'email']: r.erro });
  };

  return (
    <View style={{ gap: 14 }}>
      <Field label="Nome" value={f.nome} onChangeText={set('nome')} placeholder="Seu nome" error={erros.nome} />
      <Field label="Nome de usuário" value={f.usuario} onChangeText={set('usuario')} placeholder="ex.: maria.lima" autoCapitalize="none" error={erros.usuario} hint="Único na plataforma." />
      <Field label="E-mail" value={f.email} onChangeText={set('email')} placeholder="voce@exemplo.com" autoCapitalize="none" keyboardType="email-address" error={erros.email} />
      <Field label="Senha" value={f.senha} onChangeText={set('senha')} placeholder="Mínimo de 8 caracteres" secureTextEntry error={erros.senha} />
      <StrengthMeter senha={f.senha} />
      <Field label="Confirmar senha" value={f.conf} onChangeText={set('conf')} placeholder="Repita a senha" secureTextEntry error={erros.conf} />

      <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: aceite }} onPress={() => { setAceite((a) => !a); setErros((e) => ({ ...e, aceite: '' })); }} style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-start' }}>
        <View style={[s.box, aceite && { backgroundColor: c.primary, borderColor: c.primary }]}>
          {aceite ? <Text style={{ color: c.primaryForeground, fontSize: 13, fontWeight: '800' }}>✓</Text> : null}
        </View>
        <Text style={[s.p, { flex: 1 }]}>
          Concordo com os termos de uso e com o tratamento dos meus dados conforme a LGPD. Posso excluir minha conta e meus dados quando quiser.
        </Text>
      </Pressable>
      {erros.aceite ? <Text style={s.err}>{erros.aceite}</Text> : null}

      <Btn full label="Criar conta" onPress={enviar} />
    </View>
  );
}

/* ───────── Recuperação e redefinição de senha ───────── */
function Recuperar({ onBack }: { onBack: () => void }) {
  const { startRecovery, confirmCode, resetPassword } = useApp();
  const [passo, setPasso] = useState<1 | 2 | 3>(1);
  const [email, setEmail] = useState('');
  const [codigo, setCodigo] = useState('');
  const [nova, setNova] = useState('');
  const [conf, setConf] = useState('');
  const [erro, setErro] = useState('');

  const passo1 = () => {
    if (!isEmail(email)) return setErro('Informe um e-mail válido.');
    startRecovery(email);
    setErro('');
    setPasso(2);
  };
  const passo2 = () => {
    const r = confirmCode(email, codigo);
    if (!r.ok) return setErro(r.erro);
    setErro('');
    setPasso(3);
  };
  const passo3 = () => {
    if (nova.length < 8 || senhaForca(nova) < 2) return setErro('Mínimo de 8 caracteres, misturando letras e números.');
    if (nova !== conf) return setErro('As senhas não conferem.');
    const r = resetPassword(email, nova);
    if (r.ok) onBack();
    else setErro(r.erro);
  };

  return (
    <View style={{ gap: 14 }}>
      <View style={{ gap: 4 }}>
        <Text style={s.h}>Recuperar senha</Text>
        <View style={s.steps}>
          {[1, 2, 3].map((n) => (
            <View key={n} style={[s.step, n <= passo && { backgroundColor: c.primary }]} />
          ))}
        </View>
        <Text style={s.hint}>Passo {passo} de 3</Text>
      </View>

      {passo === 1 && (
        <>
          <Text style={s.p}>Informe o e-mail da sua conta e enviaremos um código de verificação.</Text>
          <Field label="E-mail" value={email} onChangeText={(t) => { setEmail(t); setErro(''); }} placeholder="voce@exemplo.com" autoCapitalize="none" keyboardType="email-address" error={erro} />
          <Btn full label="Enviar código" onPress={passo1} />
        </>
      )}

      {passo === 2 && (
        <>
          <Text style={s.p}>Digite o código de 6 dígitos enviado para {email.trim()}.</Text>
          <View style={[s.demo]}>
            <Text style={s.hint}>Demonstração: o código é {CODIGO_RECUPERACAO}.</Text>
          </View>
          <Field label="Código" value={codigo} onChangeText={(t) => { setCodigo(t.replace(/\D/g, '').slice(0, 6)); setErro(''); }} placeholder="000000" keyboardType="number-pad" error={erro} />
          <Btn full label="Verificar código" onPress={passo2} disabled={codigo.length !== 6} />
          <Pressable onPress={() => startRecovery(email)} style={{ alignSelf: 'center' }}>
            <Text style={s.link}>Reenviar código</Text>
          </Pressable>
        </>
      )}

      {passo === 3 && (
        <>
          <Text style={s.p}>Escolha uma nova senha para a sua conta.</Text>
          <Field label="Nova senha" value={nova} onChangeText={(t) => { setNova(t); setErro(''); }} placeholder="Mínimo de 8 caracteres" secureTextEntry />
          <StrengthMeter senha={nova} />
          <Field label="Confirmar nova senha" value={conf} onChangeText={(t) => { setConf(t); setErro(''); }} placeholder="Repita a senha" secureTextEntry error={erro} />
          <Btn full label="Redefinir senha" onPress={passo3} />
        </>
      )}

      <Divider />
      <Pressable onPress={onBack} style={{ alignSelf: 'center' }}>
        <Text style={s.link}>← Voltar para o login</Text>
      </Pressable>
    </View>
  );
}

const s = StyleSheet.create({
  glyph: { color: c.primary, fontSize: 38 },
  brand: { color: c.foreground, fontSize: 18, fontWeight: '800', letterSpacing: 6 },
  h: { color: c.foreground, fontSize: 20, fontWeight: '700' },
  p: { color: c.mutedForeground, fontSize: 14, lineHeight: 20 },
  small: { color: c.accent, fontSize: 11, letterSpacing: 2.4, fontFamily: 'monospace' },
  hint: { color: c.mutedForeground, fontSize: 12 },
  err: { color: c.danger, fontSize: 12 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 8 },
  link: { color: c.primary, fontSize: 14, fontWeight: '600' },
  eye: { color: c.mutedForeground, fontSize: 12, fontWeight: '600' },
  box: { width: 20, height: 20, borderRadius: 6, borderWidth: 1, borderColor: c.border, alignItems: 'center', justifyContent: 'center', marginTop: 1 },
  steps: { flexDirection: 'row', gap: 6, marginTop: 6 },
  step: { flex: 1, height: 4, borderRadius: 2, backgroundColor: c.border },
  demo: { borderRadius: 10, padding: 10, backgroundColor: withAlpha(c.accent, 0.1), borderWidth: 1, borderColor: withAlpha(c.accent, 0.3) },
});

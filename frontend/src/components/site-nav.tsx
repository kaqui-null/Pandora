import { usePathname } from 'expo-router';
import { Platform, Pressable, type PressableStateCallbackType, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useApp } from '@/features/app/store';
import { palette, withAlpha } from '@/features/home/theme';
import { useGo } from '@/lib/nav';
import { Avatar } from '@/ui/kit';

type HoverState = PressableStateCallbackType & { hovered?: boolean };
const IS_WEB = Platform.OS === 'web';

interface Item {
  href: string;
  label: string;
  glyph: string;
  match: string[];
}

const ITEMS: Item[] = [
  { href: '/', label: 'Início', glyph: '◎', match: [] },
  { href: '/catalogo', label: 'Catálogo', glyph: '▤', match: ['/obra', '/universo', '/imersao'] },
  { href: '/backlog', label: 'Para Depois', glyph: '◔', match: [] },
  { href: '/feed', label: 'Feed', glyph: '✦', match: [] },
  { href: '/mensagens', label: 'Mensagens', glyph: '✉', match: [] },
];

function useActive() {
  const path = usePathname();
  return (it: Item) =>
    it.href === '/' ? path === '/' : path.startsWith(it.href) || it.match.some((m) => path.startsWith(m));
}

/** Web: barra flutuante de vidro no topo. Celular: barra de abas inferior. */
export default function SiteNav() {
  return IS_WEB ? <WebNav /> : <BottomBar />;
}

function WebNav() {
  const go = useGo();
  const { me } = useApp();
  const active = useActive();
  const path = usePathname();

  return (
    <View pointerEvents="box-none" style={styles.webWrap}>
      <View style={styles.pill}>
        <Pressable accessibilityRole="link" onPress={() => go.push('/')} style={styles.brand}>
          <Text style={styles.brandGlyph}>◎</Text>
          <Text style={styles.brandText}>PANDORA</Text>
        </Pressable>

        <View style={styles.items}>
          {ITEMS.map((it) => {
            const on = active(it);
            return (
              <Pressable
                key={it.href}
                accessibilityRole="link"
                accessibilityLabel={it.label}
                onPress={() => go.push(it.href)}
                style={(s: HoverState) => [styles.item, on && styles.itemOn, !on && s.hovered && styles.itemHover, pointer]}>
                <Text style={[styles.itemText, on && { color: palette.primary }]}>{it.label}</Text>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.account}>
          {me ? (
            <Pressable
              accessibilityRole="link"
              accessibilityLabel="Meu perfil"
              onPress={() => go.push('/perfil')}
              style={(s: HoverState) => [styles.me, (path.startsWith('/perfil') || s.hovered) && styles.itemOn, pointer]}>
              <Avatar nome={me.nome} color={me.avatarColor} uri={me.avatarUri} size={26} />
              <Text style={styles.meText}>@{me.usuario}</Text>
            </Pressable>
          ) : (
            <Pressable
              accessibilityRole="link"
              accessibilityLabel="Entrar"
              onPress={() => go.push('/login')}
              style={(s: HoverState) => [styles.login, s.hovered && { backgroundColor: '#FFC267' }, pointer]}>
              <Text style={styles.loginText}>Entrar</Text>
            </Pressable>
          )}
        </View>
      </View>
    </View>
  );
}

const NATIVE_ITEMS: Item[] = [
  ITEMS[0],
  ITEMS[1],
  ITEMS[2],
  ITEMS[3],
];

function BottomBar() {
  const go = useGo();
  const { me } = useApp();
  const active = useActive();
  const path = usePathname();
  const insets = useSafeAreaInsets();
  const perfilHref = me ? '/perfil' : '/login';
  const perfilOn = path.startsWith('/perfil') || path.startsWith('/login');

  return (
    <View style={[styles.bottom, { paddingBottom: Math.max(insets.bottom, 8) }]}>
      {NATIVE_ITEMS.map((it) => {
        const on = active(it);
        return (
          <Pressable key={it.href} accessibilityRole="tab" onPress={() => go.push(it.href)} style={styles.tab}>
            <Text style={[styles.tabGlyph, on && { color: palette.primary }]}>{it.glyph}</Text>
            <Text style={[styles.tabLabel, on && { color: palette.primary }]}>{it.label}</Text>
          </Pressable>
        );
      })}
      <Pressable accessibilityRole="tab" onPress={() => go.push(perfilHref)} style={styles.tab}>
        <Text style={[styles.tabGlyph, perfilOn && { color: palette.primary }]}>◐</Text>
        <Text style={[styles.tabLabel, perfilOn && { color: palette.primary }]}>{me ? 'Perfil' : 'Entrar'}</Text>
      </Pressable>
    </View>
  );
}

const pointer = IS_WEB ? ({ cursor: 'pointer' } as object) : null;

const styles = StyleSheet.create({
  webWrap: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 50,
    paddingHorizontal: 16,
    paddingTop: 14,
    alignItems: 'center',
  },
  pill: {
    width: '100%',
    maxWidth: 1152,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingLeft: 22,
    paddingRight: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(245, 174, 75, 0.16)',
    backgroundColor: 'rgba(6, 11, 19, 0.6)',
    boxShadow: '0 10px 40px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.05)',
    backdropFilter: 'blur(14px)',
  } as object,
  brand: { flexDirection: 'row', alignItems: 'center', gap: 10, marginRight: 24 },
  brandGlyph: { color: palette.primary, fontSize: 18 },
  brandText: { color: palette.foreground, fontSize: 13, fontWeight: '800', letterSpacing: 4.5 },
  items: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 2, flexWrap: 'wrap' },
  item: { paddingVertical: 8, paddingHorizontal: 15, borderRadius: 999 },
  itemOn: { backgroundColor: withAlpha(palette.primary, 0.14), boxShadow: 'inset 0 0 0 1px rgba(245,174,75,0.35)' } as object,
  itemHover: { backgroundColor: 'rgba(255,255,255,0.06)' },
  itemText: { color: palette.mutedForeground, fontSize: 13, fontWeight: '600', letterSpacing: 0.3 },
  account: { marginLeft: 12 },
  me: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 4, paddingLeft: 5, paddingRight: 14, borderRadius: 999 },
  meText: { color: palette.foreground, fontSize: 13, fontWeight: '600' },
  login: { borderRadius: 999, backgroundColor: palette.primary, paddingHorizontal: 20, paddingVertical: 9 },
  loginText: { color: palette.primaryForeground, fontSize: 13, fontWeight: '700' },
  bottom: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: palette.border,
    backgroundColor: 'rgba(6, 11, 19, 0.97)',
    paddingTop: 8,
  },
  tab: { flex: 1, alignItems: 'center', gap: 2, paddingVertical: 2 },
  tabGlyph: { color: palette.mutedForeground, fontSize: 18 },
  tabLabel: { color: palette.mutedForeground, fontSize: 10, fontWeight: '600' },
});

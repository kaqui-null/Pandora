import { Image } from 'expo-image';
import { useState, type ReactNode } from 'react';
import {
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type PressableStateCallbackType,
  type StyleProp,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';

import { useApp } from '@/features/app/store';
import { formatNota } from '@/features/home/backlog';
import { palette, withAlpha } from '@/features/home/theme';
import { useGo } from '@/lib/nav';

export const c = {
  ...palette,
  danger: '#F66D67',
  success: '#65C86B',
  surface: '#0A111B',
  raised: '#101A28',
};

const IS_WEB = Platform.OS === 'web';
type HoverState = PressableStateCallbackType & { hovered?: boolean };
const pointer = IS_WEB ? ({ cursor: 'pointer' } as object) : null;
const noOutline = IS_WEB ? ({ outlineStyle: 'none' } as object) : null;

/* ───────── Card ───────── */
export function Card({
  children,
  style,
  pad = 20,
  onPress,
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  pad?: number;
  onPress?: () => void;
}) {
  if (onPress) {
    return (
      <Pressable
        accessibilityRole="button"
        onPress={onPress}
        style={(s: HoverState) => [
          k.card,
          { padding: pad },
          s.hovered && { borderColor: withAlpha(c.primary, 0.5) },
          s.pressed && { opacity: 0.85 },
          pointer,
          style,
        ]}>
        {children}
      </Pressable>
    );
  }
  return <View style={[k.card, { padding: pad }, style]}>{children}</View>;
}

/* ───────── Botão ───────── */
type Variant = 'primary' | 'outline' | 'ghost' | 'danger' | 'soft';
const VARIANTS: Record<Variant, { box: object; hover: object; text: object }> = {
  primary: { box: { backgroundColor: c.primary }, hover: { backgroundColor: '#FFC267' }, text: { color: c.primaryForeground } },
  outline: { box: { borderWidth: 1, borderColor: c.border, backgroundColor: 'rgba(5,9,17,0.4)' }, hover: { backgroundColor: 'rgba(255,255,255,0.07)' }, text: { color: c.foreground } },
  ghost: { box: {}, hover: { backgroundColor: 'rgba(255,255,255,0.06)' }, text: { color: c.mutedForeground } },
  danger: { box: { borderWidth: 1, borderColor: withAlpha(c.danger, 0.45), backgroundColor: withAlpha(c.danger, 0.12) }, hover: { backgroundColor: withAlpha(c.danger, 0.22) }, text: { color: c.danger } },
  soft: { box: { backgroundColor: withAlpha(c.primary, 0.13), borderWidth: 1, borderColor: withAlpha(c.primary, 0.3) }, hover: { backgroundColor: withAlpha(c.primary, 0.22) }, text: { color: c.primary } },
};

export function Btn({
  label,
  onPress,
  variant = 'primary',
  size = 'md',
  icon,
  disabled,
  full,
}: {
  label: string;
  onPress?: () => void;
  variant?: Variant;
  size?: 'md' | 'sm';
  icon?: string;
  disabled?: boolean;
  full?: boolean;
}) {
  const v = VARIANTS[variant];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      onPress={onPress}
      style={(s: HoverState) => [
        k.btn,
        size === 'sm' && k.btnSm,
        full && { alignSelf: 'stretch' },
        v.box,
        s.hovered && !disabled && v.hover,
        s.pressed && { opacity: 0.8 },
        disabled && { opacity: 0.4 },
        pointer,
      ]}>
      {icon ? <Text style={[k.btnText, size === 'sm' && { fontSize: 13 }, v.text]}>{icon}</Text> : null}
      <Text style={[k.btnText, size === 'sm' && { fontSize: 13 }, v.text]}>{label}</Text>
    </Pressable>
  );
}

/* ───────── Chip ───────── */
export function Chip({
  label,
  active,
  onPress,
  color = c.primary,
}: {
  label: string;
  active?: boolean;
  onPress?: () => void;
  color?: string;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: !!active }}
      onPress={onPress}
      style={(s: HoverState) => [
        k.chip,
        active && { backgroundColor: withAlpha(color, 0.16), borderColor: withAlpha(color, 0.6) },
        !active && s.hovered && { backgroundColor: 'rgba(255,255,255,0.06)' },
        pointer,
      ]}>
      <Text style={[k.chipText, active && { color }]}>{label}</Text>
    </Pressable>
  );
}

/* ───────── Campo de texto ───────── */
export function Field({
  label,
  error,
  hint,
  right,
  style,
  ...input
}: TextInputProps & { label?: string; error?: string; hint?: string; right?: ReactNode }) {
  const [focus, setFocus] = useState(false);
  return (
    <View style={{ gap: 6 }}>
      {label ? <Text style={k.label}>{label}</Text> : null}
      <View style={[k.fieldBox, focus && k.fieldFocus, !!error && k.fieldError]}>
        <TextInput
          {...input}
          placeholderTextColor="#5E6B79"
          onFocus={(e) => {
            setFocus(true);
            input.onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocus(false);
            input.onBlur?.(e);
          }}
          style={[k.input, input.multiline && { minHeight: 96, textAlignVertical: 'top' }, noOutline, style]}
        />
        {right}
      </View>
      {error ? <Text style={k.errText}>{error}</Text> : hint ? <Text style={k.hint}>{hint}</Text> : null}
    </View>
  );
}

/* ───────── Pequenos blocos ───────── */
export function SectionTitle({ children, right }: { children: ReactNode; right?: ReactNode }) {
  return (
    <View style={k.sectionRow}>
      <Text style={k.sectionTitle}>{children}</Text>
      {right}
    </View>
  );
}

export function Divider() {
  return <View style={{ height: 1, backgroundColor: c.border }} />;
}

export function Avatar({
  nome,
  color = c.primary,
  uri,
  size = 40,
}: {
  nome: string;
  color?: string;
  uri?: string;
  size?: number;
}) {
  const ini = nome
    .split(/[\s.]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');
  if (uri) {
    return <Image source={{ uri }} style={{ width: size, height: size, borderRadius: size / 2 }} contentFit="cover" />;
  }
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: withAlpha(color, 0.2),
        borderWidth: 1,
        borderColor: withAlpha(color, 0.6),
        alignItems: 'center',
        justifyContent: 'center',
      }}>
      <Text style={{ color, fontWeight: '700', fontSize: size * 0.38 }}>{ini || '?'}</Text>
    </View>
  );
}

export function ProgressBar({ value, color = c.primary }: { value: number; color?: string }) {
  return (
    <View style={{ height: 6, borderRadius: 3, backgroundColor: c.secondary, overflow: 'hidden' }}>
      <View style={{ width: `${Math.max(0, Math.min(1, value)) * 100}%`, height: 6, backgroundColor: color }} />
    </View>
  );
}

export function BarRow({
  label,
  value,
  max,
  color = c.primary,
  suffix,
}: {
  label: string;
  value: number;
  max: number;
  color?: string;
  suffix?: string;
}) {
  return (
    <View style={{ gap: 5 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Text style={k.rowLabel}>{label}</Text>
        <Text style={k.rowValue}>{suffix ?? value}</Text>
      </View>
      <ProgressBar value={max ? value / max : 0} color={color} />
    </View>
  );
}

export function Stat({ label, value, sub, color = c.primary }: { label: string; value: string; sub?: string; color?: string }) {
  return (
    <View style={k.stat}>
      <Text style={[k.statValue, { color }]}>{value}</Text>
      <Text style={k.statLabel}>{label}</Text>
      {sub ? <Text style={k.hint}>{sub}</Text> : null}
    </View>
  );
}

export function Segmented<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { key: T; label: string; glyph?: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <View style={k.segmented}>
      {options.map((o) => {
        const active = o.key === value;
        return (
          <Pressable
            key={o.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            onPress={() => onChange(o.key)}
            style={(s: HoverState) => [
              k.segItem,
              active && k.segActive,
              !active && s.hovered && { backgroundColor: 'rgba(255,255,255,0.05)' },
              pointer,
            ]}>
            <Text style={[k.segText, active && { color: c.primary }]}>
              {o.glyph ? `${o.glyph}  ` : ''}
              {o.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function EmptyState({
  glyph = '◎',
  title,
  text,
  children,
}: {
  glyph?: string;
  title: string;
  text?: string;
  children?: ReactNode;
}) {
  return (
    <View style={k.empty}>
      <Text style={{ fontSize: 34, color: c.primary, opacity: 0.8 }}>{glyph}</Text>
      <Text style={k.emptyTitle}>{title}</Text>
      {text ? <Text style={k.emptyText}>{text}</Text> : null}
      {children}
    </View>
  );
}

/** Nota em estrelas (aceita frações). */
export function Stars({ value, size = 14 }: { value: number; size?: number }) {
  const pct = (Math.max(0, Math.min(5, value)) / 5) * 100;
  const base = { fontSize: size, letterSpacing: 2 } as const;
  return (
    <View accessibilityLabel={`Nota ${formatNota(value)} de 5`} style={{ alignSelf: 'flex-start' }}>
      <Text style={[base, { color: '#2A3646' }]}>★★★★★</Text>
      <View style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${pct}%`, overflow: 'hidden' }}>
        <Text numberOfLines={1} style={[base, { color: c.primary, width: size * 8 }]}>
          ★★★★★
        </Text>
      </View>
    </View>
  );
}

/** Seletor de nota 0,0 a 5,0 com uma casa decimal (RN04). */
export function RatingInput({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const step = (d: number) => onChange(Math.max(0, Math.min(5, Math.round((value + d) * 10) / 10)));
  return (
    <View style={{ alignItems: 'center', gap: 12 }}>
      <Text style={{ fontSize: 46, fontWeight: '700', color: c.primary }}>{formatNota(value)}</Text>
      <Stars value={value} size={30} />
      <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
        <Btn size="sm" variant="outline" label="−0,5" onPress={() => step(-0.5)} />
        <Btn size="sm" variant="outline" label="−0,1" onPress={() => step(-0.1)} />
        <Btn size="sm" variant="outline" label="+0,1" onPress={() => step(0.1)} />
        <Btn size="sm" variant="outline" label="+0,5" onPress={() => step(0.5)} />
      </View>
      <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
        {[1, 2, 3, 4, 5].map((n) => (
          <Chip key={n} label={`${n},0`} active={value === n} onPress={() => onChange(n)} />
        ))}
      </View>
    </View>
  );
}

/* ───────── Modal ───────── */
export function ModalSheet({
  visible,
  onClose,
  title,
  subtitle,
  children,
  footer,
  width = 520,
}: {
  visible: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
  width?: number;
}) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={k.overlay}>
        <Pressable accessibilityLabel="Fechar" style={StyleSheet.absoluteFill} onPress={onClose} />
        <View style={[k.sheet, { maxWidth: width }]}>
          <View style={k.sheetHeader}>
            <View style={{ flex: 1 }}>
              <Text style={k.sheetTitle}>{title}</Text>
              {subtitle ? <Text style={k.hint}>{subtitle}</Text> : null}
            </View>
            <Pressable accessibilityLabel="Fechar" onPress={onClose} style={[k.close, pointer]}>
              <Text style={{ color: c.mutedForeground, fontSize: 18 }}>✕</Text>
            </Pressable>
          </View>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 20, gap: 14 }}>
            {children}
          </ScrollView>
          {footer ? <View style={k.sheetFooter}>{footer}</View> : null}
        </View>
      </View>
    </Modal>
  );
}

/** Exige login (RN02): visitantes só consultam o catálogo. */
export function RequireAuth({ children, text }: { children: ReactNode; text?: string }) {
  const { me } = useApp();
  const go = useGo();
  if (me) return <>{children}</>;
  return (
    <Card>
      <EmptyState
        glyph="✦"
        title="Entre para continuar"
        text={text ?? 'Esta área é exclusiva para usuários cadastrados.'}>
        <View style={{ flexDirection: 'row', gap: 10, marginTop: 8 }}>
          <Btn label="Entrar ou criar conta" onPress={() => go.push('/login')} />
        </View>
      </EmptyState>
    </Card>
  );
}

/** Seguir / deixar de seguir (RN13: não é possível seguir a si mesmo). */
export function FollowButton({ userId, size = 'sm' }: { userId: string; size?: 'sm' | 'md' }) {
  const { me, following, toggleFollow } = useApp();
  const go = useGo();
  const [hover, setHover] = useState(false);
  if (me?.id === userId) return null;
  const segue = following.includes(userId);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={segue ? 'Deixar de seguir' : 'Seguir'}
      onHoverIn={() => setHover(true)}
      onHoverOut={() => setHover(false)}
      onPress={() => (me ? toggleFollow(userId) : go.push('/login'))}
      style={[
        k.btn,
        size === 'sm' && k.btnSm,
        segue
          ? hover
            ? VARIANTS.danger.box
            : VARIANTS.outline.box
          : VARIANTS.soft.box,
        pointer,
      ]}>
      <Text
        style={[
          k.btnText,
          size === 'sm' && { fontSize: 13 },
          segue ? (hover ? VARIANTS.danger.text : VARIANTS.outline.text) : VARIANTS.soft.text,
        ]}>
        {segue ? (hover ? 'Deixar de seguir' : '✓ Seguindo') : '+ Seguir'}
      </Text>
    </Pressable>
  );
}

/** Força da senha: 0 a 4. */
export function senhaForca(s: string) {
  let n = 0;
  if (s.length >= 8) n++;
  if (/[a-z]/i.test(s) && /\d/.test(s)) n++;
  if (/[A-Z]/.test(s) && /[a-z]/.test(s)) n++;
  if (/[^A-Za-z0-9]/.test(s) || s.length >= 12) n++;
  return n;
}

export function StrengthMeter({ senha }: { senha: string }) {
  const f = senhaForca(senha);
  const cores = [c.border, c.danger, '#F5AE4B', c.success, c.success];
  const nomes = ['', 'Fraca', 'Razoável', 'Boa', 'Forte'];
  if (!senha) return null;
  return (
    <View style={{ gap: 6 }}>
      <View style={{ flexDirection: 'row', gap: 4 }}>
        {[1, 2, 3, 4].map((i) => (
          <View key={i} style={{ flex: 1, height: 4, borderRadius: 2, backgroundColor: i <= f ? cores[f] : c.border }} />
        ))}
      </View>
      <Text style={k.hint}>Força da senha: {nomes[f]}</Text>
    </View>
  );
}

export const k = StyleSheet.create({
  card: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: c.border,
    backgroundColor: 'rgba(12, 20, 31, 0.86)',
  },
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    alignSelf: 'flex-start',
    borderRadius: 999,
    paddingHorizontal: 22,
    paddingVertical: 12,
  },
  btnSm: { paddingHorizontal: 14, paddingVertical: 8 },
  btnText: { fontSize: 15, fontWeight: '600' },
  chip: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: c.border,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  chipText: { color: c.mutedForeground, fontSize: 13, fontWeight: '600' },
  label: { color: c.foreground, fontSize: 13, fontWeight: '600' },
  fieldBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: c.border,
    backgroundColor: c.surface,
    paddingHorizontal: 14,
  },
  fieldFocus: { borderColor: withAlpha(c.primary, 0.7) },
  fieldError: { borderColor: c.danger },
  input: { flex: 1, color: c.foreground, fontSize: 15, paddingVertical: 12 },
  errText: { color: c.danger, fontSize: 12 },
  hint: { color: c.mutedForeground, fontSize: 12, lineHeight: 17 },
  sectionRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  sectionTitle: { color: c.foreground, fontSize: 20, fontWeight: '700' },
  rowLabel: { color: c.foreground, fontSize: 13 },
  rowValue: { color: c.mutedForeground, fontSize: 13 },
  stat: { flexGrow: 1, flexBasis: 130, gap: 2 },
  statValue: { fontSize: 28, fontWeight: '700' },
  statLabel: { color: c.mutedForeground, fontSize: 12, letterSpacing: 0.4 },
  segmented: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignSelf: 'flex-start',
    gap: 4,
    padding: 4,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: c.border,
    backgroundColor: 'rgba(6,11,19,0.6)',
  },
  segItem: { borderRadius: 999, paddingHorizontal: 16, paddingVertical: 8 },
  segActive: { backgroundColor: withAlpha(c.primary, 0.14) },
  segText: { color: c.mutedForeground, fontSize: 13, fontWeight: '600' },
  empty: { alignItems: 'center', gap: 8, paddingVertical: 28, paddingHorizontal: 12 },
  emptyTitle: { color: c.foreground, fontSize: 17, fontWeight: '700', textAlign: 'center' },
  emptyText: { color: c.mutedForeground, fontSize: 14, lineHeight: 20, textAlign: 'center', maxWidth: 420 },
  overlay: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    backgroundColor: 'rgba(2, 5, 10, 0.75)',
  },
  sheet: {
    width: '100%',
    maxHeight: '88%',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: withAlpha(c.primary, 0.22),
    backgroundColor: '#0B1320',
    overflow: 'hidden',
    boxShadow: '0 24px 70px rgba(0,0,0,0.6)',
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: c.border,
  },
  sheetTitle: { color: c.foreground, fontSize: 18, fontWeight: '700' },
  sheetFooter: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    flexWrap: 'wrap',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: c.border,
  },
  close: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
});

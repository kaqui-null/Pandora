import type { ReactNode } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { palette } from '@/features/home/theme';
import { useGo } from '@/lib/nav';
import { CosmosBackdrop } from './CosmosBackdrop';
import { c } from './kit';

const IS_WEB = Platform.OS === 'web';

/** Moldura padrão das páginas internas: fundo, largura máxima, voltar e cabeçalho. */
export function Page({
  title,
  eyebrow,
  subtitle,
  right,
  back,
  maxWidth = 1152,
  children,
}: {
  title?: string;
  eyebrow?: string;
  subtitle?: string;
  right?: ReactNode;
  back?: boolean;
  maxWidth?: number;
  children: ReactNode;
}) {
  const go = useGo();
  return (
    <View style={styles.root}>
      <CosmosBackdrop />
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ paddingTop: IS_WEB ? 104 : 12, paddingBottom: IS_WEB ? 72 : 40 }}>
          <View style={[styles.col, { maxWidth }]}>
            {back ? (
              <Pressable accessibilityRole="button" onPress={go.back} style={styles.back}>
                <Text style={styles.backText}>← Voltar</Text>
              </Pressable>
            ) : null}
            {title ? (
              <View style={styles.header}>
                <View style={{ flex: 1, minWidth: 240, gap: 6 }}>
                  {eyebrow ? <Text style={styles.eyebrow}>{eyebrow}</Text> : null}
                  <Text style={styles.title}>{title}</Text>
                  {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
                </View>
                {right}
              </View>
            ) : null}
            {children}
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: palette.background },
  col: { width: '100%', alignSelf: 'center', paddingHorizontal: 16, gap: 22 },
  back: { alignSelf: 'flex-start', paddingVertical: 4 },
  backText: { color: c.mutedForeground, fontSize: 14, fontWeight: '600' },
  header: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', gap: 16 },
  eyebrow: { color: palette.accent, fontSize: 12, letterSpacing: 3.2, fontFamily: 'monospace' },
  title: { color: c.foreground, fontSize: 34, fontWeight: '700', lineHeight: 40 },
  subtitle: { color: c.mutedForeground, fontSize: 15, lineHeight: 22, maxWidth: 620 },
});

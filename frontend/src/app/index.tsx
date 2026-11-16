import { StatusBar } from 'expo-status-bar';
import { Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ActivityFeed } from '@/features/home/components/ActivityFeed';
import { HeroSection } from '@/features/home/components/HeroSection';
import { PillarsSection } from '@/features/home/components/PillarsSection';
import { TopRatedSection } from '@/features/home/components/TopRatedSection';
import { palette } from '@/features/home/theme';
import { useViewportWidth } from '@/features/home/useViewportWidth';

export default function HomeScreen() {
  const width = useViewportWidth();
  const wide = width >= 1024;

  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <ScrollView showsVerticalScrollIndicator={false}>
          {/* Na web, a barra de abas flutuante já mostra a marca e o universo começa sob ela. */}
          {Platform.OS !== 'web' && (
            <View style={styles.brandBar}>
              <Text style={styles.brand}>◎ Pandora</Text>
            </View>
          )}

          <HeroSection />

          <View style={styles.section}>
            <PillarsSection />
          </View>

          <View style={[styles.section, styles.mainRow, wide && styles.mainRowWide]}>
            <View style={wide ? styles.mainColumn : undefined}>
              <TopRatedSection />
            </View>
            <View style={wide ? styles.sideColumn : undefined}>
              <ActivityFeed />
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: palette.background },
  safeArea: { flex: 1 },
  brandBar: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: palette.border,
  },
  brand: { color: palette.primary, fontSize: 18, fontWeight: '700' },
  section: {
    width: '100%',
    maxWidth: 1152,
    alignSelf: 'center',
    paddingHorizontal: 16,
    paddingTop: 48,
  },
  mainRow: { gap: 40, paddingBottom: 80 },
  mainRowWide: { flexDirection: 'row' },
  mainColumn: { flex: 2 },
  sideColumn: { flex: 1 },
});

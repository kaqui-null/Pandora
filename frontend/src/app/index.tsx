import { StatusBar } from 'expo-status-bar';
import { ScrollView, StyleSheet, View } from 'react-native';

import { HeroSection } from '@/features/home/components/HeroSection';
import { palette } from '@/features/home/theme';

/** Home: apenas o universo interativo. Cada planeta leva a uma seção do Pandora. */
export default function HomeScreen() {
  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <ScrollView showsVerticalScrollIndicator={false} bounces={false}>
        <HeroSection />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: palette.background },
});

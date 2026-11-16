import { useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { obras } from '../data';
import { HOME_ROUTES } from '../routes';
import { useViewportWidth } from '../useViewportWidth';
import { palette } from '../theme';
import { ObraCard } from './ObraCard';

const GAP = 16;

export function TopRatedSection() {
  const router = useRouter();
  const width = useViewportWidth();
  const colunas = width < 640 ? 3 : 6;
  const top = [...obras].sort((a, b) => b.nota - a.nota).slice(0, 6);

  return (
    <View>
      <Text style={styles.heading}>Mais bem avaliadas</Text>
      <View style={styles.grid}>
        {top.map((obra) => (
          <View key={obra.id} style={{ width: `${100 / colunas}%`, padding: GAP / 2 }}>
            <ObraCard obra={obra} onPress={() => router.push(HOME_ROUTES.obra)} />
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  heading: { marginBottom: 16, color: palette.foreground, fontSize: 24, fontWeight: '700' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', margin: -GAP / 2 },
});

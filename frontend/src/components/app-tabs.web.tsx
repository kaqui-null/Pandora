import {
  Tabs,
  TabList,
  TabTrigger,
  TabSlot,
  TabTriggerSlotProps,
  TabListProps,
} from 'expo-router/ui';
import { Pressable, type PressableStateCallbackType, StyleSheet, Text, View } from 'react-native';

import { palette } from '@/features/home/theme';

type HoverState = PressableStateCallbackType & { hovered?: boolean };

export default function AppTabs() {
  return (
    <Tabs>
      <TabSlot style={{ height: '100%' }} />

      <TabList asChild>
        <CustomTabList>
          <TabTrigger name="home" href="/" asChild>
            <TabButton>Início</TabButton>
          </TabTrigger>

          <TabTrigger name="explore" href="/explore" asChild>
            <TabButton>Explorar</TabButton>
          </TabTrigger>
        </CustomTabList>
      </TabList>
    </Tabs>
  );
}

export function TabButton({ children, isFocused, ...props }: TabTriggerSlotProps) {
  const { ref: _ref, ...pressableProps } = props;

  return (
    <Pressable
      {...pressableProps}
      style={(state: HoverState) => [
        styles.tab,
        isFocused && styles.tabActive,
        state.hovered && !isFocused && styles.tabHover,
        state.pressed && styles.pressed,
      ]}>
      <Text style={[styles.tabText, isFocused && styles.tabTextActive]}>{children}</Text>
    </Pressable>
  );
}

export function CustomTabList(props: TabListProps) {
  return (
    <View {...props} pointerEvents="box-none" style={styles.tabListContainer}>
      <View style={styles.innerContainer}>
        <View style={styles.brand}>
          <Text style={styles.brandGlyph}>◎</Text>
          <Text style={styles.brandText}>PANDORA</Text>
        </View>

        <View style={styles.tabs}>{props.children}</View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  tabListContainer: {
    position: 'absolute',
    width: '100%',
    paddingHorizontal: 16,
    paddingTop: 14,
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
  },
  innerContainer: {
    flexGrow: 1,
    maxWidth: 1152,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingLeft: 22,
    paddingRight: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(245, 174, 75, 0.16)',
    backgroundColor: 'rgba(6, 11, 19, 0.55)',
    boxShadow: '0 10px 40px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.05)',
    backdropFilter: 'blur(14px)',
  } as object,
  brand: { marginRight: 'auto', flexDirection: 'row', alignItems: 'center', gap: 10 },
  brandGlyph: { color: palette.primary, fontSize: 18 },
  brandText: { color: palette.foreground, fontSize: 13, fontWeight: '800', letterSpacing: 4.5 },
  tabs: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  tab: {
    paddingVertical: 8,
    paddingHorizontal: 18,
    borderRadius: 999,
    cursor: 'pointer',
  } as object,
  tabActive: {
    backgroundColor: 'rgba(245, 174, 75, 0.14)',
    boxShadow: 'inset 0 0 0 1px rgba(245, 174, 75, 0.35)',
  } as object,
  tabHover: { backgroundColor: 'rgba(255, 255, 255, 0.06)' },
  tabText: { color: palette.mutedForeground, fontSize: 13, fontWeight: '600', letterSpacing: 0.4 },
  tabTextActive: { color: palette.primary },
  pressed: { opacity: 0.7 },
});

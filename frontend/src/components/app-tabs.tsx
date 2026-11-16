import { NativeTabs } from 'expo-router/native-tabs';

import { palette } from '@/features/home/theme';

export default function AppTabs() {
  return (
    <NativeTabs
      backgroundColor={palette.background}
      indicatorColor={palette.secondary}
      iconColor={{ default: palette.mutedForeground, selected: palette.primary }}
      labelStyle={{
        default: { color: palette.mutedForeground },
        selected: { color: palette.primary },
      }}>
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Label>Início</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          src={require('@/assets/images/tabIcons/home.png')}
          renderingMode="template"
        />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="explore">
        <NativeTabs.Trigger.Label>Explorar</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          src={require('@/assets/images/tabIcons/explore.png')}
          renderingMode="template"
        />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}

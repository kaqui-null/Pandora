import { DarkTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { Platform, View } from 'react-native';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import SiteNav from '@/components/site-nav';
import ToastHost from '@/components/toast-host';
import { AppProvider } from '@/features/app/store';
import { palette } from '@/features/home/theme';

SplashScreen.preventAutoHideAsync();

const theme = {
  ...DarkTheme,
  colors: { ...DarkTheme.colors, background: palette.background, card: palette.background, primary: palette.primary },
};

export default function RootLayout() {
  const web = Platform.OS === 'web';
  return (
    <ThemeProvider value={theme}>
      <AppProvider>
        <AnimatedSplashOverlay />
        <View style={{ flex: 1, backgroundColor: palette.background }}>
          {web ? <SiteNav /> : null}
          <Stack
            screenOptions={{
              headerShown: false,
              animation: 'fade',
              contentStyle: { backgroundColor: palette.background },
            }}
          />
          {web ? null : <SiteNav />}
          <ToastHost />
        </View>
      </AppProvider>
    </ThemeProvider>
  );
}

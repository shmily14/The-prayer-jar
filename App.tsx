import React, { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { fontFamilies } from './src/constants/theme';
import { PrayerProvider, usePrayer } from './src/context/PrayerContext';
import { AppNavigator } from './src/navigation/AppNavigator';

void SplashScreen.preventAutoHideAsync();

function AppShell({ fontsReady }: { fontsReady: boolean }) {
  const { hydrated, theme } = usePrayer();
  const ready = fontsReady && hydrated;

  useEffect(() => {
    if (ready) {
      void SplashScreen.hideAsync();
    }
  }, [ready]);

  if (!ready) {
    return (
      <View style={[styles.loader, { backgroundColor: theme.background }]}>
        <ActivityIndicator size="small" color={theme.accent} />
      </View>
    );
  }

  return <AppNavigator />;
}

export default function App() {
  const [fontsLoaded, fontError] = useFonts({
    [fontFamilies.serifRegular]: require('./assets/fonts/Lora_400Regular.ttf'),
    [fontFamilies.serifItalic]: require('./assets/fonts/Lora_400Regular_Italic.ttf'),
    [fontFamilies.serifMedium]: require('./assets/fonts/Lora_500Medium.ttf'),
    [fontFamilies.serifSemiBold]: require('./assets/fonts/Lora_600SemiBold.ttf'),
    [fontFamilies.serifBold]: require('./assets/fonts/Lora_700Bold.ttf'),
  });

  const fontsReady = fontsLoaded || Boolean(fontError);

  return (
    <SafeAreaProvider>
      <PrayerProvider>
        <AppShell fontsReady={fontsReady} />
      </PrayerProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loader: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

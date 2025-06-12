import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { useFonts } from 'expo-font';
import { Stack, useRouter } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import 'react-native-reanimated';
import { useColorScheme } from '@/hooks/useColorScheme';
import { AuthContext } from '@/contexts/AuthContext';
import { PetContext } from '@/contexts/PetContext';

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [userToken, setUserToken] = useState<string>('');
  const [selectedPetId, setSelectedPetId] = useState<string | null>(null);
  const colorScheme = useColorScheme();
  const router = useRouter();
  const [loaded] = useFonts({
    SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf'),
  });

  useEffect(() => {
    if (loaded) {
      SplashScreen.hideAsync();
    }

    if (loaded && !userToken) {
      router.replace({
        pathname: `/login`,
      });
    }
  }, [loaded, userToken, router]);

  if (!loaded) {
    return null;
  }

  return (
    <AuthContext.Provider value={{
      token: userToken,
      setToken: setUserToken,
    }}>
      <PetContext.Provider value={{
        selectedPetId,
        setSelectedPetId,
      }}>
        <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
          <Stack>
            <Stack.Screen name="login" options={{ headerShown: false }} />
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="+not-found" />
          </Stack>
          <StatusBar style="auto" />
        </ThemeProvider>
      </PetContext.Provider>
    </AuthContext.Provider>
  );
}
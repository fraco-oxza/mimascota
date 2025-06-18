import { useFonts } from 'expo-font';
import { Stack, useRouter } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import 'react-native-reanimated';
import { AuthContext } from '@/contexts/AuthContext';
import { PetContext } from '@/contexts/PetContext';
import { Pet } from '@/constants/types';

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [userToken, setUserToken] = useState<string>('');
  const [selectedPet, setSelectedPet] = useState<Pet | null>(null);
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
    <AuthContext.Provider
      value={{
        token: userToken,
        setToken: setUserToken,
      }}>
      <PetContext.Provider
        value={{
          selectedPet,
          setSelectedPet,
        }}>
        <Stack>
          <Stack.Screen name="login" options={{ headerShown: false }} />
          <Stack.Screen name="register" options={{ headerShown: false }} />
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="+not-found" />
        </Stack>
        <StatusBar style="auto" />
      </PetContext.Provider>
    </AuthContext.Provider>
  );
}

import { useFonts } from 'expo-font';
import { Stack, useRouter } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useState } from 'react';
import 'react-native-reanimated';
import { AuthContext } from '@/contexts/AuthContext';
import { PetContext } from '@/contexts/PetContext';
import { Pet } from '@/constants/types';
import { deleteToken, getToken, saveToken, saveSelectedPetId, getSelectedPetId, deleteSelectedPetId } from '@/lib/handleUserToken';
import { SafeAreaProvider } from 'react-native-safe-area-context';

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [userToken, setUserToken] = useState<string>('');
  const [selectedPet, setSelectedPet] = useState<Pet | null>(null);
  const router = useRouter();
  const [loaded] = useFonts({
    SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf'),
  });

  const handleSetToken = async (token: string) => {
    if (token) {
      await saveToken(token);
    } else {
      await deleteToken();
      await deleteSelectedPetId(); // Limpiar la mascota seleccionada cuando se cierra sesión
      setSelectedPet(null); // Limpiar el estado local también
    }

    setUserToken(token);
  };

  const handleSetSelectedPet = async (pet: Pet | null) => {
    if (pet && pet.id) {
      await saveSelectedPetId(pet.id.toString());
    }
    setSelectedPet(pet);
  };

  useEffect(() => {
    const handleToken = async () => {
      const savedToken = await getToken();

      if (!savedToken) {
        setUserToken('');
        return;
      }

      setUserToken(savedToken);
    };

    handleToken();
  }, [userToken]);

  useEffect(() => {
    if (loaded) {
      SplashScreen.hideAsync();
    }

    if (loaded && !userToken) {
      router.replace({
        pathname: "/login",
      });
    }
  }, [loaded, userToken, router]);

  if (!loaded) {
    return null;
  }

  return (
    <SafeAreaProvider>
      <AuthContext.Provider
        value={{
          token: userToken,
          setToken: handleSetToken,
        }}>
        <PetContext.Provider
          value={{
            selectedPet,
            setSelectedPet: handleSetSelectedPet,
          }}>
          <Stack>
            <Stack.Screen name="login" options={{ headerShown: false }} />
            <Stack.Screen name="register" options={{ headerShown: false }} />
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="thread-detail" options={{ headerShown: false }} />
            <Stack.Screen name="+not-found" />
          </Stack>
        </PetContext.Provider>
      </AuthContext.Provider>
    </SafeAreaProvider>
  );
}

import DefaultLayout from '@/components/ui/DefaultLayout';
import React, { useCallback, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import SelectedPet from '@/components/pets/SelectedPet';
import ContentCard from '@/components/pets/ContentCard';
import MyPetsContainer from '@/components/pets/MyPetsContainer';
import PetInfoContainer from '@/components/pets/PetInfoContainer';
import TextButton from '@/components/ui/TextButton';
import { Pet } from '@/constants/types';
import TextHeader from '@/components/ui/TextHeader';
import { usePetContext } from '@/contexts/PetContext';
import { router, useFocusEffect } from 'expo-router';
import { useAuthContext } from '@/contexts/AuthContext';
import { COLORS, MISC } from '@/constants/styles';
import Ionicons from '@expo/vector-icons/Ionicons';
import { getAllPets } from '@/lib/api';
import { getSelectedPetId } from '@/lib/handleUserToken';

export default function PetsScreen() {
  const { selectedPet, setSelectedPet } = usePetContext();
  const { token, setToken } = useAuthContext();
  const [allUserPets, setAllUserPets] = useState<Pet[] | null>(null);
  const [isPetError, setIsPetError] = useState(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const requestAllPets = async (forceSelectFirst = false) => {
    setIsLoading(true);

    const { data, error, statusCode } = await getAllPets(token);

    if (statusCode === 401 || statusCode === 403) {
      setToken('');
      setIsLoading(false);

      return;
    }

    if (error || data === null || data.length === 0) {
      setIsPetError(true);
      setIsLoading(false);
      return;
    }

    setIsPetError(false);

    setAllUserPets(data);
    setIsLoading(false);

    // Si no hay mascota seleccionada o se fuerza seleccionar la primera
    if (!selectedPet || forceSelectFirst) {
      // Intentar obtener la mascota seleccionada persistida
      const savedPetId = await getSelectedPetId();
      
      if (savedPetId && !forceSelectFirst) {
        // Buscar la mascota con el ID guardado
        const savedPet = data.find(pet => pet.id?.toString() === savedPetId);
        if (savedPet) {
          setSelectedPet(savedPet);
          return;
        }
      }
      
      // Si no se encontró la mascota guardada o se fuerza la primera, seleccionar la primera
      setSelectedPet(data[0]);
    }
  };

  const goToPetRegister = () => {
    router.replace({ pathname: '/pet-register' });
  };

  useFocusEffect(
    useCallback(() => {
      requestAllPets(false);
    }, []),
  );

  return (
    <DefaultLayout>
      <TextHeader text={'MisMascotas'} />

      {!isPetError ? (
        <View style={styles.page}>
          <SelectedPet
            imageUrl={selectedPet?.photo}
            updatePetList={requestAllPets}
          />
          <ContentCard label={'MisMascotas'}>
            <MyPetsContainer pets={allUserPets} isLoading={isLoading} />
          </ContentCard>
          <ContentCard label={'MiDetalle'}>
            <PetInfoContainer pet={selectedPet} isLoading={isLoading} />
          </ContentCard>
        </View>
      ) : (
        <View style={styles.page}>
          <View style={styles.notPetIcon}>
            <Ionicons name={'paw'} color={COLORS.primary} size={75} />
          </View>
          <Text style={styles.notPetTitle}>
            Tu primera mascota te está esperando
          </Text>
          <Text style={styles.notPetSubtitle}>
            Añade a tu fiel compañero para comenzar a llevar un seguimiento
            completo de su salud, alimentación y bienestar
          </Text>

          <TextButton
            onPress={goToPetRegister}
            text={'Añadir mi primera mascota'}
            variant={'primary'}
          />
        </View>
      )}
    </DefaultLayout>
  );
}

const styles = StyleSheet.create({
  page: {
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 25,
  },
  myPetsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 10,
  },
  notPetIcon: {
    width: 150,
    height: 150,
    borderRadius: 75,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.secondary,
  },
  notPetTitle: {
    fontSize: MISC.largerFontSize,
    textAlign: 'center',
    fontWeight: 500,
    width: '100%',
  },
  notPetSubtitle: {
    fontSize: MISC.largeFontSize,
    textAlign: 'center',
    width: '100%',
    color: COLORS.gray,
  },
});

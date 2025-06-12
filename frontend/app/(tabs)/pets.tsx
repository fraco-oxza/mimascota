import DefaultLayout from '@/components/ui/DefaultLayout';
import React, { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import SelectedPet from '@/components/pets/SelectedPet';
import ContentCard from '@/components/pets/ContentCard';
import MyPetsContainer from '@/components/pets/MyPetsContainer';
import PetInfoContainer from '@/components/pets/PetInfoContainer';
import TextButton from '@/components/ui/TextButton';
import { Pet } from '@/constants/types';
import TextHeader from '@/components/ui/TextHeader';
import { usePetContext } from '@/contexts/PetContext';
import { useFocusEffect } from 'expo-router';
import { getPetFromID } from '@/lib/api';
import { useAuthContext } from '@/contexts/AuthContext';
import { COLORS } from '@/constants/styles';
import Ionicons from '@expo/vector-icons/Ionicons';

export default function PetsScreen() {
  const { selectedPetId, setSelectedPetId } = usePetContext();
  const { token } = useAuthContext();
  const [allUserPets, setAllUserPets] = useState<Pet[] | null>(null);
  const [selectedPet, setSelectedPet] = useState<Pet | null>(null);
  const [isPetError, setIsPetError] = useState(false);

  const requestPet = async () => {
    if (!selectedPetId) return;

    const { data, error } = await getPetFromID(selectedPetId, token);

    if (error || data == null) {
      setIsPetError(true);
      return;
    }
  };

  useFocusEffect(
    useCallback(() => {
      setIsPetError(false);

      if (!selectedPetId) return;

      requestPet();

    }, [selectedPetId]),
  );


  return (
    <DefaultLayout>
      <TextHeader text={'Mi selección'} />

      {isPetError ?
        <View style={styles.page}>
          <SelectedPet imageUrl={selectedPet?.photoUrl} />
          <ContentCard label={'MisMascotas'}>
            <MyPetsContainer pets={allUserPets} selectedPetId={selectedPetId} setSelectedPetId={setSelectedPetId} />
          </ContentCard>
          <ContentCard label={'MiDetalle'}>
            <PetInfoContainer pet={selectedPet} />
          </ContentCard>
          <TextButton onPress={() => {
          }} text={'Cerrar sesión'} variant={'secondary'} />
        </View> :
        <View>
          <View style={styles.notPetIcon}>
            <Ionicons name={'paw'} color={COLORS.accent} size={50} />
          </View>
        </View>
      }

    </DefaultLayout>
  );
}

const styles = StyleSheet.create({
  page: {
    flexDirection: 'column',
    justifyContent: 'center',
    gap: 25,
  },
  myPetsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 10,
  },
  notPetIcon: {
    width: 100,
    height: 100,
    backgroundColor: COLORS.secondary,
  },
});
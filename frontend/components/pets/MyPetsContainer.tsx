import { StyleSheet, Text, View } from 'react-native';
import SelectPetButton from '@/components/pets/SelectPetButton';
import React from 'react';
import { Pet } from '@/constants/types';
import { usePetContext } from '@/contexts/PetContext';
import LoadingIndicator from '@/components/ui/LoadingIndicator';
import { COLORS, MISC } from '@/constants/styles';

interface Props {
  pets: Pet[] | null;
  isLoading?: boolean;
}

export default function MyPetsContainer({ pets, isLoading = false }: Props) {
  const { selectedPet, setSelectedPet } = usePetContext();

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <LoadingIndicator color={COLORS.accent} size={'large'} />
        <Text style={styles.loadingText}>Cargando todas tus mascotas...</Text>
      </View>
    );
  }

  const handlePetSelection = (pet: Pet) => {
    if (pet.id === selectedPet?.id) return;

    setSelectedPet(pet);
  };

  return (
    <View style={styles.myPetsContainer}>
      {pets?.map((pet: Pet) => (
        <SelectPetButton
          type={pet?.petType}
          isPressable={true}
          imageUrl={pet.photo}
          name={pet.name}
          key={pet.id}
          small={true}
          isActive={pet.id === selectedPet?.id}
          onPress={() => handlePetSelection(pet)}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  myPetsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-evenly',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
    paddingHorizontal: 8,
  },
  loadingContainer: {
    padding: 10,
    alignItems: 'center',
    display: 'flex',
    justifyContent: 'center',
    gap: 10,
  },
  loadingText: {
    fontSize: MISC.midFontSize,
    color: COLORS.gray,
  },
});

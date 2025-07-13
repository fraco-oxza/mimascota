import { StyleSheet, View } from 'react-native';
import SelectPetButton from '@/components/pets/SelectPetButton';
import React from 'react';
import { Pet } from '@/constants/types';
import { usePetContext } from '@/contexts/PetContext';
import LoadingTextIndicator from '@/components/ui/LoadingTextIndicator';

interface Props {
  pets: Pet[] | null;
  isLoading?: boolean;
}

export default function MyPetsContainer({ pets, isLoading = false }: Props) {
  const { selectedPet, setSelectedPet } = usePetContext();

  if (isLoading) {
    return (
      <LoadingTextIndicator text={'Cargando todas tus mascotas...'}/>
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
});

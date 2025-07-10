import { StyleSheet, View } from 'react-native';
import SelectPetButton from '@/components/pets/SelectPetButton';
import React from 'react';
import { Pet } from '@/constants/types';
import { usePetContext } from '@/contexts/PetContext';

interface Props {
  pets: Pet[] | null;
}

export default function MyPetsContainer({ pets }: Props) {
  const { selectedPet, setSelectedPet } = usePetContext();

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
          onPress={() => setSelectedPet(pet)}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  myPetsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
    paddingHorizontal: 15,
  },
});

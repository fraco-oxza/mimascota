import { StyleSheet, View } from 'react-native';
import SelectPetButton from '@/components/profile/SelectPetButton';
import React from 'react';
import { Pet } from '@/constants/types';

interface Props {
  pets: Pet[] | null;
  selectedPetId: string | null;
  setSelectedPetId: (petId: string) => void;
}

export default function MyPetsContainer({ pets, selectedPetId, setSelectedPetId }: Props) {

  return (
    <View style={styles.myPetsContainer}>
      {pets?.map(({ id, photoUrl, name }) => <SelectPetButton isPressable={true} imageUrl={photoUrl} name={name}
                                                              key={id} small={true} isActive={id == selectedPetId}
                                                              onPress={() => setSelectedPetId(id)} />)}
    </View>
  );
}

const styles = StyleSheet.create({
  myPetsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 10,
    paddingVertical: 10,
  },
});



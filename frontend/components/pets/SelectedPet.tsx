import { StyleSheet, View } from 'react-native';
import TextButton from '@/components/ui/TextButton';
import React from 'react';
import SelectPetButton from '@/components/pets/SelectPetButton';

interface Props {
  imageUrl: string | undefined;
}

export default function SelectedPet({ imageUrl }: Props) {
  return (
    <View style={styles.container}>
      <SelectPetButton
        imageUrl={imageUrl}
        isPressable={false}
        isActive={true}
      />
      <TextButton
        onPress={() => {}}
        text={'Quitar mascota'}
        variant={'secondary'}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
    gap: 20,
  },
});

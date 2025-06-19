import { StyleSheet, View } from 'react-native';
import TextButton from '@/components/ui/TextButton';
import React from 'react';
import SelectPetButton from '@/components/pets/SelectPetButton';
import { deletePetWithID } from '@/lib/api';
import { usePetContext } from '@/contexts/PetContext';
import { useAuthContext } from '@/contexts/AuthContext';
import useFadingText from '@/hooks/useFadingText';
import FadingText from '@/components/ui/FadingText';

interface Props {
  imageUrl: string | undefined;
}

export default function SelectedPet({ imageUrl }: Props) {
  const { selectedPet, setSelectedPet } = usePetContext();
  const { token } = useAuthContext();
  const { message, isVisible, showMessage } = useFadingText(2000);

  const handleDeletePet = async () => {
    const petId = selectedPet?.id;

    if (!petId) return;

    const { error } = await deletePetWithID(petId, token);

    if (error) {
      showMessage('No se pudo borrar tu mascota');
      return;
    }

    setSelectedPet(null);

    showMessage('Mascota borrada correctamente');
  };

  return (
    <View style={styles.container}>
      <SelectPetButton
        type={selectedPet?.petType}
        imageUrl={imageUrl}
        isPressable={false}
        isActive={true}
      />

      <FadingText message={message} isVisible={isVisible} />

      <TextButton
        onPress={handleDeletePet}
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

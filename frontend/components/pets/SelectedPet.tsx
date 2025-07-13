import { StyleSheet, View } from 'react-native';
import TextButton from '@/components/ui/TextButton';
import { useState } from 'react';
import SelectPetButton from '@/components/pets/SelectPetButton';
import { deletePetWithID } from '@/lib/api';
import { usePetContext } from '@/contexts/PetContext';
import { useAuthContext } from '@/contexts/AuthContext';
import useFadingText from '@/hooks/useFadingText';
import FadingText from '@/components/ui/FadingText';
import { deleteSelectedPetId } from '@/lib/handleUserToken';

interface Props {
  imageUrl: string | undefined;
  updatePetList: (forceSelectFirst: boolean) => Promise<void>;
}

export default function SelectedPet({ imageUrl, updatePetList }: Props) {
  const { selectedPet, setSelectedPet } = usePetContext();
  const { token } = useAuthContext();
  const { message, isVisible, showMessage } = useFadingText(2000);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleDeletePet = async () => {
    const petId = selectedPet?.id;

    if (!petId) return;

    setIsLoading(true);

    const { error } = await deletePetWithID(petId, token);

    if (error) {
      showMessage('No se pudo borrar tu mascota');
      setIsLoading(false);
      return;
    }

    setSelectedPet(null);
    await deleteSelectedPetId(); // Eliminar el ID de la mascota seleccionada del almacenamiento
    await updatePetList(true);

    showMessage('Mascota borrada correctamente');
    setIsLoading(false);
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
        text={isLoading ? 'Quitando mascota...' : 'Quitar mascota'}
        variant={'secondary'}
        disabled={!selectedPet || isLoading}
        isLoading={isLoading}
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

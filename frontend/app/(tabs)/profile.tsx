import DefaultLayout from '@/components/ui/DefaultLayout';
import GradientText from '@/components/ui/GradientText';
import { COLORS, LIB } from '@/constants/styles';
import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import SelectedPet from '@/components/profile/SelectedPet';
import ContentCard from '@/components/profile/ContentCard';
import MyPetsContainer from '@/components/profile/MyPetsContainer';
import PetInfoContainer from '@/components/profile/PetInfoContainer';
import TextButton from '@/components/ui/TextButton';
import { Pet } from '@/constants/types';

export default function ProfileScreen() {
  const [selectedPetId, setSelectedPetId] = useState<string | null>(null);
  const [selectedPets, setSelectedPets] = useState<Pet[] | null>(null);
  const [selectedPet, setSelectedPet] = useState<Pet | null>(null);

  return (
    <DefaultLayout>
      <View style={styles.header}>
        <GradientText colors={[COLORS.primary, COLORS.accent]} style={LIB.h1}>
          MiPerfil
        </GradientText>
      </View>
      <View style={styles.page}>
        <SelectedPet imageUrl={selectedPet?.photoUrl} />
        <ContentCard label={'MisMascotas'}>
          <MyPetsContainer pets={selectedPets} selectedPetId={selectedPetId} setSelectedPetId={setSelectedPetId} />
        </ContentCard>
        <ContentCard label={'MiDetalle'}>
          <PetInfoContainer pet={selectedPet} />
        </ContentCard>
        <TextButton onPress={() => {
        }} text={'Cerrar sesión'} variant={'secondary'} />
      </View>
    </DefaultLayout>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    marginBottom: 10,
  },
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
});

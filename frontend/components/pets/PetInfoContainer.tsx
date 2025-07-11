import { Pet, PET_TYPES } from '@/constants/types';
import { StyleSheet, Text, View } from 'react-native';
import { COLORS, MISC } from '@/constants/styles';
import LoadingIndicator from '@/components/ui/LoadingIndicator';

interface Props {
  pet: Pet | null;
  isLoading?: boolean;
}

interface InfoProps {
  name: string;
  value: string;
}

function InfoLabel({ name, value }: InfoProps) {
  return (
    <View style={styles.infoLabelContainer}>
      <Text style={styles.infoLabelName}>{name}</Text>
      <Text style={styles.infoLabelValue}>{value}</Text>
    </View>
  );
}

export default function PetInfoContainer({ pet, isLoading = false }: Props) {
  const typeValue = PET_TYPES[pet?.petType as unknown as keyof typeof PET_TYPES];
  const typeText = pet?.breed
    ? `${typeValue} - ${pet?.breed}`
    : String(typeValue);
  const weightText = pet?.weight ? `${pet?.weight} kg` : '';
  const date = pet?.birthday ? new Date(pet.birthday) : undefined;
  const birthdayText = date
    ? date.toLocaleDateString('es', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    })
    : '';

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <LoadingIndicator size={'small'}></LoadingIndicator>
        <Text style={styles.loadingText}>
          Cargando información de tu mascota...
        </Text>
      </View>
    );
  }


  return (
    <View>
      {pet?.name && <InfoLabel name={'Nombre:'} value={pet?.name} />}
      {pet?.petType && <InfoLabel name={'Tipo:'} value={typeText} />}
      {pet?.weight && <InfoLabel name={'Peso:'} value={weightText} />}
      {pet?.birthday && (
        <InfoLabel name={'Fecha de nacimiento:'} value={birthdayText} />
      )}
      {pet?.chipNumber && (
        <InfoLabel name={'Número chip:'} value={pet?.chipNumber} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  infoLabelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  infoLabelName: {
    fontSize: MISC.midFontSize,
    fontWeight: 300,
  },
  infoLabelValue: {
    fontSize: MISC.midFontSize,
  },
  loadingContainer: {
    padding: 10,
    alignItems: 'center',
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 10,
  },
  loadingText: {
    fontSize: MISC.midFontSize,
    color: COLORS.gray,
  },
});

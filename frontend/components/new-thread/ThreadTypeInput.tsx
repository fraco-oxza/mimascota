import { StyleSheet, Text, View } from 'react-native';
import { COLORS, MISC } from '@/constants/styles';
import React from 'react';
import ThreadTypeButton from '@/components/new-thread/ThreadTypeButton';
import { THREAD_TYPES } from '@/constants/types';

interface Props {
  value: string;
  setValue: (value: string) => void;
  errorMsg?: string;
}

interface ThreadButtonProps {
  iconEmoji: string;
  label: string;
  text: string;
  value: string;
}

export default function ThreadTypeInput({ value, setValue, errorMsg }: Props) {
  const threadTypes: ThreadButtonProps[] = [
    {
      iconEmoji: '❓',
      label: THREAD_TYPES.Help,
      text: 'Necesitas ayuda con tu mascota',
      value: 'Help',
    },
    {
      iconEmoji: '🏠',
      label: THREAD_TYPES.Adoption,
      text: 'Mascotas en adopción o búsqueda de hogar',
      value: 'Adoption',
    },
    {
      iconEmoji: '📇',
      label: THREAD_TYPES.Health,
      text: 'Consultas sobre salud y bienestar',
      value: 'Health',
    },
    {
      iconEmoji: '🎓',
      label: THREAD_TYPES.Training,
      text: 'Consejos de entrenamiento y comportamiento',
      value: 'Training',
    },
    {
      iconEmoji: '💬',
      label: THREAD_TYPES.General,
      text: 'Conversación general sobre mascotas',
      value: 'General',
    },
    {
      iconEmoji: '🔍',
      label: THREAD_TYPES.Lost,
      text: 'Mascotas perdidas o encontradas',
      value: 'Lost',
    },
  ];

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Tipo de Hilo</Text>
      <View style={styles.buttonsContainer}>
        {threadTypes.map((t: ThreadButtonProps) => (
          <ThreadTypeButton
            key={t.value}
            label={t.label}
            value={t.value}
            setValue={setValue}
            text={t.text}
            iconEmoji={t.iconEmoji}
            isSelected={value === t.value}></ThreadTypeButton>
        ))}
      </View>
      {errorMsg && <Text style={styles.errorText}>{errorMsg}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  buttonsContainer: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: 15,
    columnGap: 10,
    marginTop: 5,
    justifyContent: 'center',
  },
  container: {
    width: '100%',
  },
  label: {
    fontSize: MISC.midFontSize,
  },
  errorText: {
    marginLeft: 'auto',
    color: COLORS.red,
    fontSize: MISC.smallFontSize,
    marginTop: 1,
  },
});

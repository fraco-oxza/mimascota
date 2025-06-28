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
      label: THREAD_TYPES.HELP,
      text: 'Necesitas ayuda con tu mascota',
      value: 'HELP',
    },
    {
      iconEmoji: '🏠',
      label: 'Adopción',
      text: 'Mascotas en adopción o búsqueda de hogar',
      value: 'ADOPTION',
    },
    {
      iconEmoji: '📇',
      label: 'Salud',
      text: 'Consultas sobre salud y bienestar',
      value: 'HEALTH',
    },
    {
      iconEmoji: '🎓',
      label: 'Entrenamiento',
      text: 'Consejos de entrenamiento y comportamiento',
      value: 'TRAINING',
    },
    {
      iconEmoji: '💬',
      label: 'General',
      text: 'Conversación general sobre mascotas',
      value: 'GENERAL',
    },
    {
      iconEmoji: '🔍',
      label: 'Perdidos',
      text: 'Mascotas perdidas o encontradas',
      value: 'LOST',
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

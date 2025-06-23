import DefaultLayout from '@/components/ui/DefaultLayout';
import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import RouteHeader from '@/components/ui/RouteHeader';
import GradientBackground from '@/components/ui/GradientBackground';
import Ionicons from '@expo/vector-icons/Ionicons';
import { COLORS, LIB, MISC } from '@/constants/styles';
import ThreadTypeInput from '@/components/new-thread/ThreadTypeInput';
import InputField from '@/components/ui/InputField';
import TextButton from '@/components/ui/TextButton';

export default function NewThreadScreen() {
  const [threadType, setThreadType] = useState<string>('');
  const [threadTitle, setThreadTitle] = useState<string>('');
  const [threadDescription, setThreadDescription] = useState<string>('');

  const handlePublishThread = () => {};

  return (
    <DefaultLayout>
      <RouteHeader text={'Crear nuevo hilo'} />
      <GradientBackground style={styles.threadHeader}>
        <View style={styles.threadHeaderIcon}>
          <Ionicons
            name={'document-outline'}
            color={COLORS.base}
            size={MISC.largerIconSize}
          />
        </View>
        <Text style={styles.threadHeaderText}>
          Comparte tu experiencia y conecta con otros amantes de las mascotas
        </Text>
      </GradientBackground>
      <View style={[LIB.container, LIB.shadow, styles.form]}>
        <ThreadTypeInput value={threadType} setValue={setThreadType} />
        <View style={{ width: '100%' }}>
          <InputField
            label={'Título del Hilo'}
            placeholder={'Escribe un título descriptivo...'}
            value={threadTitle}
            setValue={setThreadTitle}
          />
          <Text style={styles.text}>
            Un buen título ayuda a otros usuarios a encontrar tu hilo
          </Text>
        </View>

        <View style={{ width: '100%' }}>
          <InputField
            placeholder={'Describe tu situación, pregunta o experiencia...'}
            label={'Descripción'}
            value={threadDescription}
            setValue={setThreadDescription}
            large={true}
          />
          <Text style={styles.text}>
            Proporciona detalles para que otros puedan ayudarte mejor
          </Text>
        </View>
        <TextButton onPress={handlePublishThread} text={'Publicar Hilo'} variant={'primary'} />
      </View>
    </DefaultLayout>
  );
}

const styles = StyleSheet.create({
  threadHeader: {
    padding: 20,
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
    marginTop: 20,
  },
  threadHeaderText: {
    color: COLORS.tertiary,
    fontSize: MISC.midFontSize,
    textAlign: 'center',
    fontWeight: 500,
  },
  threadHeaderIcon: {
    backgroundColor: COLORS.iconCircle,
    padding: 20,
    borderRadius: '50%',
  },
  form: {
    alignItems: 'center',
    gap: 20,
    marginTop: 20,
  },
  text: {
    color: COLORS.gray,
    marginTop: 6,
  },
});

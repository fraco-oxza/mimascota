import DefaultLayout from '@/components/ui/DefaultLayout';
import React, { useCallback, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import RouteHeader from '@/components/ui/RouteHeader';
import GradientBackground from '@/components/ui/GradientBackground';
import Ionicons from '@expo/vector-icons/Ionicons';
import { COLORS, LIB, MISC } from '@/constants/styles';
import ThreadTypeInput from '@/components/new-thread/ThreadTypeInput';
import InputField from '@/components/ui/InputField';
import TextButton from '@/components/ui/TextButton';
import { router, useFocusEffect } from 'expo-router';
import { CreateNewThreadSchema } from '@/constants/schemas';
import { createNewThread } from '@/lib/api';
import { NewThread, THREAD_TYPES } from '@/constants/types';
import { useAuthContext } from '@/contexts/AuthContext';
import useFadingText from '@/hooks/useFadingText';
import FadingText from '@/components/ui/FadingText';

export default function NewThreadScreen() {
  const [threadType, setThreadType] = useState<string>('');
  const [threadTitle, setThreadTitle] = useState<string>('');
  const [threadDescription, setThreadDescription] = useState<string>('');
  const [threadTypeError, setThreadTypeError] = useState<string>('');
  const [threadTitleError, setThreadTitleError] = useState<string>('');
  const [threadDescriptionError, setThreadDescriptionError] =
    useState<string>('');
  const { token, setToken } = useAuthContext();
  const { message, isVisible, showMessage } = useFadingText(2000);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  useFocusEffect(
    useCallback(() => {
      resetAllFields();
      cleanAllErrors();
    }, []),
  );

  const cleanAllErrors = () => {
    setThreadTypeError('');
    setThreadTitleError('');
    setThreadDescriptionError('');
  };

  const resetAllFields = () => {
    setThreadType('');
    setThreadTitle('');
    setThreadDescription('');
  };

  const handlePublishThread = async () => {
    cleanAllErrors();
    setIsLoading(true);

    const validateFields = CreateNewThreadSchema.safeParse({
      threadType,
      threadTitle,
      threadDescription,
    });

    if (!validateFields.success) {
      const errors = validateFields.error.flatten().fieldErrors;

      if (errors.threadType) setThreadTypeError(errors.threadType[0]);
      if (errors.threadTitle) setThreadTitleError(errors.threadTitle[0]);
      if (errors.threadDescription)
        setThreadDescriptionError(errors.threadDescription[0]);

      setIsLoading(false);

      return;
    }

    const newThread: NewThread = {
      threadType: threadType as unknown as typeof THREAD_TYPES,
      title: threadTitle,
      description: threadDescription,
    };

    const { data, error, statusCode } = await createNewThread(token, newThread);

    if (statusCode === 401 || statusCode === 403) {
      setToken('');
      setIsLoading(false);

      return;
    }

    if (error || data === null) {
      showMessage(error);
      setIsLoading(false);

      return;
    }

    setIsLoading(false);
    router.replace('/forum');
  };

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
        <ThreadTypeInput
          value={threadType}
          setValue={setThreadType}
          errorMsg={threadTypeError}
        />
        <View style={{ width: '100%' }}>
          <InputField
            label={'Título del Hilo'}
            placeholder={'Escribe un título descriptivo...'}
            value={threadTitle}
            setValue={setThreadTitle}
            errorMsg={threadTitleError}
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
            errorMsg={threadDescriptionError}
          />
          <Text style={styles.text}>
            Proporciona detalles para que otros puedan ayudarte mejor
          </Text>
        </View>
        <TextButton
          onPress={handlePublishThread}
          text={isLoading ? 'Publicando...' : 'Publicar Hilo'}
          variant={'primary'}
          disabled={isLoading}
          isLoading={isLoading}
        />
        <FadingText message={message} isVisible={isVisible} />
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

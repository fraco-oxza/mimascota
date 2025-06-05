import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import React, { useState } from 'react';
import DefaultLayout from '@/components/ui/DefaultLayout';
import GradientText from '@/components/ui/GradientText';
import { COLORS, LIB } from '@/constants/styles';
import InputField from '@/components/ui/InputField';
import TextButton from '@/components/ui/TextButton';
import ErrorText from '@/components/ui/ErrorText';
import RegisterText from '@/components/login/RegisterText';
import { LoginSchema } from '@/constants/schemas';
import { loginUser } from '@/lib/api';
import { useAuthContext } from '@/contexts/AuthContext';

export default function LoginScreen() {
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [emailErrorMsg, setEmailErrorMsg] = useState<string>('');
  const [passwordErrorMsg, setPasswordErrorMsg] = useState<string>('');
  const [apiErrorMsg, setApiErrorMsg] = useState<string>('');
  const { setToken } = useAuthContext();

  const cleanErrors = () => {
    setEmailErrorMsg('');
    setPasswordErrorMsg('');
    setApiErrorMsg('');
  };

  const handleLogin = async () => {
    cleanErrors();

    const validateFields = LoginSchema.safeParse({
      email,
      password,
    });

    if (!validateFields.success) {
      const errors = validateFields.error.flatten().fieldErrors;

      if (errors.email) setEmailErrorMsg(errors.email[0]);
      if (errors.password) setPasswordErrorMsg(errors.password[0]);

      return;
    }

    try {
      const { data, error } = await loginUser(email, password);

      if (error || data == null) {
        setApiErrorMsg(error);
        return;
      }

      setToken(data.token);

      router.replace({
        pathname: `/`,
      });

    } catch (e) {
      setApiErrorMsg('Algo pasó');
    }
  };

  return (
    <DefaultLayout>

      <View style={styles.container}>
        <GradientText colors={[COLORS.primary, COLORS.accent]} style={[LIB.title, styles.title]}>
          MiMascota
        </GradientText>
        <InputField label={''} placeholder={'Ingrese su correo electrónico'} value={email} setValue={setEmail}
                    errorMsg={emailErrorMsg} />
        <InputField label={''} placeholder={'Ingrese su contraseña'} value={password} setValue={setPassword}
                    isSecure={true} errorMsg={passwordErrorMsg} />
        <ErrorText message={apiErrorMsg} testId={'response-text'} />

        <TextButton text={'Iniciar sesión'} variant={'primary'} onPress={handleLogin} />

        <RegisterText />

      </View>

    </DefaultLayout>
  );
}

const styles = StyleSheet.create(
  {
    container: {
      gap: 10,
      marginTop: 180,
      height: '100%',
    },
    title: {
      marginBottom: 20,
    },
  },
);
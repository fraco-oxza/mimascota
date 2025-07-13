import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import React, { useState } from 'react';
import DefaultLayout from '@/components/ui/DefaultLayout';
import GradientText from '@/components/ui/GradientText';
import { COLORS, LIB } from '@/constants/styles';
import InputField from '@/components/ui/InputField';
import TextButton from '@/components/ui/TextButton';
import RegisterText from '@/components/login/RegisterText';
import { LoginSchema } from '@/constants/schemas';
import { loginUser } from '@/lib/api';
import { useAuthContext } from '@/contexts/AuthContext';
import FadingText from '@/components/ui/FadingText';
import useFadingText from '@/hooks/useFadingText';

export default function LoginScreen() {
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [emailErrorMsg, setEmailErrorMsg] = useState<string>('');
  const [passwordErrorMsg, setPasswordErrorMsg] = useState<string>('');
  const { setToken } = useAuthContext();
  const { message, isVisible, showMessage } = useFadingText(2500);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const cleanErrors = () => {
    setEmailErrorMsg('');
    setPasswordErrorMsg('');
  };

  const handleLogin = async () => {
    cleanErrors();
    setIsLoading(true);

    const validateFields = LoginSchema.safeParse({
      email,
      password,
    });

    if (!validateFields.success) {
      const errors = validateFields.error.flatten().fieldErrors;

      if (errors.email) setEmailErrorMsg(errors.email[0]);
      if (errors.password) setPasswordErrorMsg(errors.password[0]);

      setIsLoading(false);

      return;
    }

    try {
      const { data, error } = await loginUser(email, password);

      if (error || data == null) {
        showMessage(error);
        setIsLoading(false);

        return;
      }

      setToken(data.token);

      router.replace({
        pathname: "/",
      });
    } catch (e) {
      showMessage('Algo pasó :$');
      setIsLoading(false);
    }

    setIsLoading(false);
  };

  return (
    <DefaultLayout>
      <View style={styles.container}>
        <GradientText
          colors={[COLORS.primary, COLORS.accent]}
          style={[LIB.title, styles.title]}>
          MiMascota
        </GradientText>
        <InputField
          placeholder={'Ingrese su correo electrónico'}
          value={email}
          setValue={setEmail}
          errorMsg={emailErrorMsg}
        />
        <InputField
          placeholder={'Ingrese su contraseña'}
          value={password}
          setValue={setPassword}
          isSecure={true}
          errorMsg={passwordErrorMsg}
        />

        <FadingText message={message} isVisible={isVisible} />

        <TextButton
          text={isLoading ? 'Iniciando sesión...' : 'Iniciar sesión'}
          variant={'primary'}
          onPress={handleLogin}
          style={styles.button}
          disabled={isLoading}
          isLoading={isLoading}
        />
        <RegisterText />
      </View>
    </DefaultLayout>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 10,
    marginTop: 180,
    height: '100%',
  },
  title: {
    marginBottom: 20,
  },
  button: {
    marginTop: 20,
  },
  loadingContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
  },
});

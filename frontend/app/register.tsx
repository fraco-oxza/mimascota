import { StyleSheet, Text, View } from 'react-native';
import React, { useState } from 'react';
import DefaultLayout from '@/components/ui/DefaultLayout';
import GradientText from '@/components/ui/GradientText';
import { COLORS, LIB } from '@/constants/styles';
import InputField from '@/components/ui/InputField';
import TextButton from '@/components/ui/TextButton';
import LoginText from '@/components/register/LoginText';
import { RegisterSchema } from '@/constants/schemas';
import { createUser, loginUser } from '@/lib/api';
import { router } from 'expo-router';
import { useAuthContext } from '@/contexts/AuthContext';
import useFadingText from '@/hooks/useFadingText';
import FadingText from '@/components/ui/FadingText';

export default function RegisterScreen() {
  const [email, setEmail] = useState<string>('');
  const [name, setName] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [confirmPassword, setConfirmPassword] = useState<string>('');
  const [emailErrorMsg, setEmailErrorMsg] = useState<string>('');
  const [nameErrorMsg, setNameErrorMsg] = useState<string>('');
  const [passwordErrorMsg, setPasswordErrorMsg] = useState<string>('');
  const [confirmPasswordErrorMsg, setConfirmPasswordErrorMsg] =
    useState<string>('');
  const { setToken } = useAuthContext();
  const { message, isVisible, showMessage } = useFadingText(2500);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const cleanErrors = () => {
    setEmailErrorMsg('');
    setNameErrorMsg('');
    setPasswordErrorMsg('');
    setConfirmPasswordErrorMsg('');
  };

  const handleRegister = async () => {
    cleanErrors();
    setIsLoading(true);

    const validateFields = RegisterSchema.safeParse({
      email,
      name,
      password,
      confirmPassword,
    });

    if (!validateFields.success) {
      const errors = validateFields.error.flatten().fieldErrors;

      if (errors.email) setEmailErrorMsg(errors.email[0]);
      if (errors.name) setNameErrorMsg(errors.name[0]);
      if (errors.password) setPasswordErrorMsg(errors.password[0]);
      if (errors.confirmPassword)
        setConfirmPasswordErrorMsg(errors.confirmPassword[0]);

      setIsLoading(false);

      return;
    }

    try {
      let { data: dataUser, error: errorUser } = await createUser(
        email,
        password,
        name,
      );

      if (errorUser || dataUser == null) {
        showMessage(errorUser);
        setIsLoading(false);

        return;
      }

      let { data: dataSession, error: errorSession } = await loginUser(
        email,
        password,
      );

      if (errorSession || dataSession == null) {
        showMessage(errorSession);
        setIsLoading(false);

        return;
      }

      setToken(dataSession.token);

      router.replace({
        pathname: "/",
      });

      setIsLoading(false);
    } catch (e) {
      showMessage('Algo pasó :$');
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
          label={'Ingrese un correo'}
          placeholder={'Correo electrónico o email'}
          value={email}
          setValue={setEmail}
          labelStyle={{ color: COLORS.labelText, fontWeight: 500 }}
          errorMsg={emailErrorMsg}
        />
        <InputField
          label={'Introduzca su nombre'}
          placeholder={'Nombre y apellido'}
          value={name}
          setValue={setName}
          labelStyle={{ color: COLORS.labelText, fontWeight: 500 }}
          errorMsg={nameErrorMsg}
        />
        <InputField
          label={'Ingrese una contraseña válida'}
          placeholder={'Contraseña'}
          value={password}
          labelStyle={{ color: COLORS.labelText, fontWeight: 500 }}
          setValue={setPassword}
          isSecure={true}
          errorMsg={passwordErrorMsg}
        />
        <InputField
          label={''}
          placeholder={'Repita la contraseña'}
          value={confirmPassword}
          setValue={setConfirmPassword}
          isSecure={true}
          errorMsg={confirmPasswordErrorMsg}
        />
        <Text style={styles.text}>
          Utiliza un mínimo de 8 caracteres con una combinación de letras,
          números y símbolos{' '}
        </Text>

        <FadingText message={message} isVisible={isVisible} />

        <TextButton
          text={isLoading ? 'Registrando...' : 'Registrar'}
          variant={'primary'}
          onPress={handleRegister}
          isLoading={isLoading}
          disabled={isLoading}
        />

        <LoginText />
      </View>
    </DefaultLayout>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 10,
    marginTop: 50,
    height: '100%',
  },
  title: {
    marginBottom: 20,
  },
  text: {
    color: COLORS.gray,
    marginBottom: 20,
  },
});

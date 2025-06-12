import { StyleSheet, Text, View } from 'react-native';
import React, { useState } from 'react';
import DefaultLayout from '@/components/ui/DefaultLayout';
import GradientText from '@/components/ui/GradientText';
import { COLORS, LIB } from '@/constants/styles';
import InputField from '@/components/ui/InputField';
import TextButton from '@/components/ui/TextButton';
import LoginText from '@/components/register/LoginText';
import ErrorText from '@/components/ui/ErrorText';
import { RegisterSchema } from '@/constants/schemas';

export default function RegisterScreen() {
  const [email, setEmail] = useState<string>('');
  const [name, setName] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [confirmPassword, setConfirmPassword] = useState<string>('');
  const [emailErrorMsg, setEmailErrorMsg] = useState<string>('');
  const [nameErrorMsg, setNameErrorMsg] = useState<string>('');
  const [passwordErrorMsg, setPasswordErrorMsg] = useState<string>('');
  const [confirmPasswordErrorMsg, setConfirmPasswordErrorMsg] = useState<string>('');
  const [apiErrorMsg, setApiErrorMsg] = useState<string>('');

  const cleanErrors = () => {
    setEmailErrorMsg('');
    setNameErrorMsg('');
    setPasswordErrorMsg('');
    setConfirmPasswordErrorMsg('');
    setApiErrorMsg('');
  };

  const handleRegister = () => {
    cleanErrors();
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
      if (errors.confirmPassword) setConfirmPasswordErrorMsg(errors.confirmPassword[0]);

      return;
    }
  };

  return (
    <DefaultLayout>
      <View style={styles.container}>
        <GradientText colors={[COLORS.primary, COLORS.accent]} style={[LIB.title, styles.title]}>
          MiMascota
        </GradientText>
        <InputField label={'Ingrese un correo'} placeholder={'Correo electrónico o email'} value={email}
                    setValue={setEmail} labelStyle={{ color: COLORS.labelText, fontWeight: 600 }}
                    errorMsg={emailErrorMsg} />
        <InputField label={'Introduzca su nombre'} placeholder={'Nombre y apellido'} value={name} setValue={setName}
                    labelStyle={{ color: COLORS.labelText, fontWeight: 600 }} errorMsg={nameErrorMsg} />
        <InputField label={'Ingrese una contraseña válida'} placeholder={'Contraseña'} value={password}
                    labelStyle={{ color: COLORS.labelText, fontWeight: 600 }}
                    setValue={setPassword}
                    isSecure={true} errorMsg={passwordErrorMsg} />
        <InputField label={''} placeholder={'Repita la contraseña'} value={confirmPassword}
                    setValue={setConfirmPassword}
                    isSecure={true} errorMsg={confirmPasswordErrorMsg} />
        <Text style={styles.text}>Utiliza un mínimo de 8 caracteres con una combinación de letras, números y
          símbolos </Text>
        <ErrorText message={apiErrorMsg} testId={'response-text'} />

        <TextButton text={'Registrar'} variant={'primary'} onPress={handleRegister} />

        <LoginText />
      </View>
    </DefaultLayout>
  );
}

const styles = StyleSheet.create(
  {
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
    },
  },
);
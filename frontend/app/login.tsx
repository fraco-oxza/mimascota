import { StyleSheet, Text, View } from 'react-native';
import { Link, router } from 'expo-router';
import React, { useState } from 'react';
import DefaultLayout from '@/components/ui/DefaultLayout';
import GradientText from '@/components/ui/GradientText';
import { COLORS, LIB } from '@/constants/styles';
import InputField from '@/components/ui/InputField';
import TextButton from '@/components/ui/TextButton';

export default function LoginScreen() {
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [error, setError] = useState<boolean>(false);
  const [responseText, setResponseText] = useState<string>('');

  const handleLogin = async () => {
    setError(false);
    setResponseText('');

    try {
      const res = await fetch('api/v1/authorize', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: email,
          password: password,
        }),
      });

      setResponseText(res.statusText);

      if (!res.ok) {
        setError(true);
        return;
      }

      router.replace({
        pathname: `/`,
      });

    } catch (e) {
      setError(true);
      setResponseText('Algo pasó');
    }
  };

  return (
    <DefaultLayout>
      <View style={styles.container}>
        <GradientText colors={[COLORS.primary, COLORS.accent]} style={LIB.h1}>
          MiMascota
        </GradientText>
        <InputField label={''} placeholder={'Ingrese su correo electrónico'} value={email} setValue={setEmail} />
        <InputField label={''} placeholder={'Ingrese su contraseña'} value={password} setValue={setPassword}
                    isSecure={true} />
        <Text testID={'response-text'}>{responseText}</Text>
        <TextButton text={'Iniciar sesión'} variant={'primary'} onPress={handleLogin} />

      </View>

      <Link href={'/'}>Ir al inicio</Link>
    </DefaultLayout>
  );
}

const styles = StyleSheet.create(
  {
    container: {
      gap: 10,
      marginTop: 150,
    },
  },
);
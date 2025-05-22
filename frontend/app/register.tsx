import { StyleSheet, Text, View } from 'react-native';
import { Link, router } from 'expo-router';
import React, { useState } from 'react';
import DefaultLayout from '@/components/ui/DefaultLayout';
import GradientText from '@/components/ui/GradientText';
import { COLORS, LIB } from '@/constants/styles';
import InputField from '@/components/ui/InputField';
import TextButton from '@/components/ui/TextButton';

export default function RegisterScreen() {
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [error, setError] = useState<boolean>(false);
  const [responseText, setResponseText] = useState<string>('');

  const handleRegister = () => {

  }

  return (
    <DefaultLayout>
      <View style={styles.container}>
        <GradientText colors={[COLORS.primary, COLORS.accent]} style={LIB.h1}>
          MiMascota
        </GradientText>
        <InputField label={''} placeholder={'Ingrese un correo electrónico'} value={email} setValue={setEmail} />
        <InputField label={''} placeholder={'Ingrese su nombre'} value={email} setValue={setEmail} />
        <InputField label={''} placeholder={'Ingrese su contraseña'} value={password} setValue={setPassword}
                    isSecure={true} />
        <InputField label={''} placeholder={'Repita la contraseña'} value={password} setValue={setPassword}
                    isSecure={true} />
        <Text testID={'response-text'}>{responseText}</Text>
        <TextButton text={'Registrar'} variant={'primary'} onPress={handleRegister} />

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
import { Link } from 'expo-router';
import { StyleSheet, Text } from 'react-native';
import React from 'react';
import { COLORS, MISC } from '@/constants/styles';

export default function LoginText() {
  return (
    <Link href={'/login'} style={styles.container}>
      <Text style={styles.text}>
        ¿Ya tienes una cuenta? <Text style={styles.accent}>Inicia sesión</Text>
      </Text>
    </Link>
  );
}

const styles = StyleSheet.create(
  {
    accent: {
      color: COLORS.primary,
      fontWeight: 500,
    },
    text: {
      textAlign: 'center',
      fontSize: MISC.midFontSize,
      color: COLORS.placeHolderText,
    },
    container: {
      padding: 10,
      marginTop: 'auto',
      height: 'auto',
    },
  },
);
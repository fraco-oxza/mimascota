import { Link } from 'expo-router';
import { StyleSheet, Text } from 'react-native';
import React from 'react';
import { COLORS, MISC } from '@/constants/styles';

export default function RegisterText() {
  return (
    <Link href={'/register'} style={styles.container}>
      <Text style={styles.text}>
        ¿No tienes una cuenta? <Text style={styles.accent}>Regístrate</Text>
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
import React from 'react';
import { COLORS, MISC } from '@/constants/styles';
import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet } from 'react-native';

interface Props {
  children?: React.ReactNode;
  style?: any;
}

export default function GradientBackground({ children, style }: Props) {
  return (
    <LinearGradient
      colors={[COLORS.primary, COLORS.accent]}
      style={[style, styles.container]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 0 }}>
      {children}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    borderRadius: MISC.borderRadius,
    backgroundColor: COLORS.accent,
  },
});

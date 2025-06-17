import GradientText from '@/components/ui/GradientText';
import { COLORS, LIB } from '@/constants/styles';
import { StyleSheet, View } from 'react-native';
import React from 'react';

interface Props {
  text: string;
}

export default function TextHeader({ text }: Props) {
  return (
    <View style={styles.header}>
      <GradientText colors={[COLORS.primary, COLORS.accent]} style={LIB.h1}>
        {text}
      </GradientText>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    marginBottom: 20,
  },
});

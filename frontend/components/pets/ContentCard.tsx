import { COLORS, LIB, MISC } from '@/constants/styles';
import { StyleSheet, Text, View } from 'react-native';
import React from 'react';

interface Props {
  label: string;
  children?: React.ReactNode;
}

export default function ContentCard({ label, children }: Props) {
  return (
    <View style={[LIB.shadow, LIB.container]}>
      <Text style={styles.containerText}>{label}</Text>
      <View style={styles.lineBreaker}></View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  containerText: {
    fontSize: MISC.largeFontSize,
    fontWeight: 500,
    color: COLORS.primary,
    height: 'auto',
  },
  lineBreaker: {
    backgroundColor: COLORS.baseDk,
    height: 2,
    width: '100%',
    paddingHorizontal: 0,
    marginVertical: 3,
  },
});

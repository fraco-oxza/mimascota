import { StyleSheet, Text, View } from 'react-native';
import { COLORS, MISC } from '@/constants/styles';
import React from 'react';

interface Props {
  value: string;
  setValue: (value: string) => void;
  errorMsg?: string;
}

export default function ThreadTypeInput({ value, setValue, errorMsg }: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>Tipo de Hilo</Text>
      <View style={styles.buttonsContainer}>


      </View>
      {errorMsg && <Text style={styles.errorText}>{errorMsg}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  buttonsContainer: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: 10,
    columnGap: 12,
    marginTop: 5,
  },
  container: {
    width: '100%',
  },
  label: {
    fontSize: MISC.midFontSize,
  },
  errorText: {
    marginLeft: 'auto',
    color: COLORS.red,
    fontSize: MISC.smallFontSize,
    marginTop: 1,
  },
});

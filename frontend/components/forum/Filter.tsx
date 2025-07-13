import { Pressable, StyleSheet, Text, View } from 'react-native';
import React from 'react';
import { COLORS, MISC } from '@/constants/styles';
import { THREAD_TYPES } from '@/constants/types';

interface Props {
  text: string;
  selected: boolean;
  onToggle: (selected: boolean) => void;
}

export default function Filter({ text, selected, onToggle }: Props) {
  return (
    <Pressable onPress={() => onToggle(!selected)}>
      <View
        style={selected ? styles.containerAccent : styles.containerSecondary}>
        <Text style={selected ? styles.textAccent : styles.textSecondary}>
          {selected && text === '❓ Ayuda' ? '❔ Ayuda' : text}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  containerAccent: {
    backgroundColor: COLORS.primary,
    padding: 10,
    marginRight: 10,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: MISC.borderRadius,
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  textAccent: {
    color: 'white',
    fontWeight: 500,
  },
  containerSecondary: {
    backgroundColor: COLORS.baseLt,
    padding: 10,
    marginRight: 10,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: MISC.borderRadius,
    borderColor: COLORS.primary,
    borderWidth: 1,
  },
  textSecondary: {
    color: 'black',
    fontWeight: 500,
  },
});

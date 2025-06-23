import { Pressable, StyleSheet, Text, View } from 'react-native';
import React, { useState } from 'react';
import { COLORS, MISC } from '@/constants/styles';

interface Props {
  text: string;
  onToggle: (selected: boolean) => void;
}

export default function Filters({ text, onToggle }: Props) {
  const [selected, setSelected] = useState(false);

  const handlePress = () => {
    const newState = !selected;
    setSelected(newState);
    onToggle(newState);
  };

  return (
    <Pressable onPress={handlePress}>
      <View
        style={selected ? styles.containerAccent : styles.containerSecondary}>
        <Text style={selected ? styles.textAccent : styles.textSecondary}>
          {text}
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

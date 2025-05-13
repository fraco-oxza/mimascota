import { ReactNode } from 'react';
import { StyleSheet, Text, TouchableNativeFeedback, View } from 'react-native';
import { COLORS, MISC } from '@/constants/styles';

interface Props {
  icon: ReactNode;
  name: string;
  value: string;
  setValue: (name: string) => void;
  isSelected: boolean;
}

export default function PetTypeButton({
                                        name,
                                        icon,
                                        value,
                                        setValue,
                                        isSelected,
                                      }: Props) {
  const handlePress = () => {
    setValue(value);
  };

  return (
    <TouchableNativeFeedback onPress={handlePress}>
      <View style={[styles.container, isSelected ? styles.isSelected : null]}>
        {icon}
        <Text style={[styles.text, isSelected ? styles.isSelectedText : null]}>
          {name}
        </Text>
      </View>
    </TouchableNativeFeedback>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.tertiary,
    borderRadius: MISC.borderInnerRadius,
    padding: 10,
    minWidth: 100,
    width: 'auto',
  },
  text: {
    fontSize: MISC.midFontSize,
  },
  isSelected: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.secondary,
  },
  isSelectedText: {
    color: COLORS.primaryDk,
  },
});

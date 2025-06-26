import { StyleSheet, Text, TouchableNativeFeedback, View } from 'react-native';
import { COLORS, MISC } from '@/constants/styles';

interface Props {
  iconEmoji: string;
  label: string;
  text: string;
  value: string;
  setValue: (value: string) => void;
  isSelected: boolean;
}

export default function ThreadTypeButton({
                                           iconEmoji,
                                           label,
                                           text,
                                           value,
                                           setValue,
                                           isSelected,
                                         }: Props) {
  return (
    <View style={styles.containerOuter}>
      <TouchableNativeFeedback onPress={() => setValue(value)}>
        <View style={[styles.container, isSelected ? styles.isSelected : null]}>
          <Text style={styles.icon}>{iconEmoji}</Text>
          <Text style={styles.label}>{label}</Text>
          <Text style={styles.text}>{text}</Text>
        </View>
      </TouchableNativeFeedback>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.tertiary,
    borderRadius: MISC.borderInnerRadius,
    padding: 10,
    maxWidth: 170,
    width: 'auto',
    minHeight: 135,
  },
  isSelected: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.secondary,
  },
  containerOuter: {
    overflow: 'hidden',
    borderRadius: MISC.borderInnerRadius,
  },
  label: {
    fontSize: MISC.midFontSize,
    fontWeight: 500,
    textAlign: 'center',
  },
  text: {
    fontSize: MISC.smallFontSize,
    fontWeight: 400,
    textAlign: 'center',
    color: COLORS.gray,
    width: '90%',
  },
  icon: {
    fontSize: MISC.largerFontSize,
  },
});

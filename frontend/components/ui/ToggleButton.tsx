import { StyleSheet, Text, TouchableNativeFeedback, View } from 'react-native';
import { COLORS, MISC } from '@/constants/styles';
import { useState } from 'react';

interface ButtonProps {
  onPress: () => void;
  text: string;
  isPressed: boolean;
}

function Button({ onPress, text, isPressed }: ButtonProps) {
  const buttonStyle = isPressed
    ? {
      backgroundColor: COLORS.primary,
      flex: 1,
    }
    : {
      backgroundColor: COLORS.tertiary,
      flex: 1,
    };

  const buttonTextStyle = isPressed
    ? { color: COLORS.fntOverPrimary }
    : {
      color: COLORS.placeHolderText,
    };

  return (
    <View style={[styles.container, buttonStyle]}>
      <TouchableNativeFeedback onPress={onPress}>
        <View style={[styles.default]}>
          <Text style={[styles.text, buttonTextStyle]}>{text}</Text>
        </View>
      </TouchableNativeFeedback>
    </View>
  );
}

interface Props {
  firstOnPress: () => void;
  secondOnPress: () => void;
  firstLabel: string;
  secondLabel: string;
  style?: any;
}

export default function ToggleButton({
                                       firstOnPress,
                                       secondOnPress,
                                       firstLabel,
                                       secondLabel,
                                       style,
                                     }: Props) {
  const [isFirstPressed, setIsFirstPressed] = useState(true);

  const handlePress = (onPress: () => void, isPressed: boolean) => {
    if (isPressed) return;

    setIsFirstPressed(!isFirstPressed);

    onPress();
  };

  return (
    <View style={[styles.buttonsContainer, style]}>
      <Button
        onPress={() => handlePress(firstOnPress, isFirstPressed)}
        text={firstLabel}
        isPressed={isFirstPressed}
      />
      <Button
        onPress={() => handlePress(secondOnPress, !isFirstPressed)}
        text={secondLabel}
        isPressed={!isFirstPressed}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
    borderRadius: MISC.borderRadius,
  },
  default: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: MISC.borderRadius,
  },
  text: {
    color: 'white',
    fontSize: MISC.smallFontSize,
  },
  buttonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    alignItems: 'center',
    width: '100%',
    backgroundColor: COLORS.tertiary,
    gap: 20,
    padding: 5,
    borderRadius: MISC.borderRadius,
  },
});

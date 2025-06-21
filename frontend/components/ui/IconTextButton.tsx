import { StyleSheet, Text, TouchableNativeFeedback, View } from 'react-native';
import { COLORS, MISC } from '@/constants/styles';
import { LinearGradient } from 'expo-linear-gradient';
import Ionicons from '@expo/vector-icons/Ionicons';

interface Props {
  onPress: () => void;
  iconName: string;
  text: string;
  variant: 'primary' | 'secondary';
  style?: any;
  iconColor: string;
  iconSize?: 'small' | 'mid' | 'large';
}

export default function IconTextButton({
  onPress,
  iconName,
  text,
  variant,
  style,
  iconColor,
  iconSize = 'mid',
}: Props) {
  const iconSizeP =
    iconSize === 'small'
      ? MISC.smallIconSize
      : iconSize === 'mid'
        ? MISC.midIconSize
        : MISC.largeIconSize;

  if (variant === 'primary') {
    return (
      <LinearGradient
        colors={[COLORS.primary, COLORS.accent]}
        style={[styles.container, style]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}>
        <TouchableNativeFeedback onPress={onPress}>
          <View style={[styles.default]}>
            <Ionicons name={iconName} color={iconColor} size={iconSizeP} />
            <Text style={[styles.text, styles.primaryText]}>{text}</Text>
          </View>
        </TouchableNativeFeedback>
      </LinearGradient>
    );
  }

  return (
    <View style={[styles.container, style]}>
      <TouchableNativeFeedback onPress={onPress}>
        <View style={[styles.default, styles.secondary]}>
          <Ionicons name={iconName} color={iconColor} size={iconSizeP} />
          <Text style={[styles.text, styles.secondaryText]}>{text}</Text>
        </View>
      </TouchableNativeFeedback>
    </View>
  );
}

const styles = StyleSheet.create({
  default: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: MISC.borderRadius,
    gap: 8,
  },
  text: {
    color: 'white',
    fontSize: MISC.smallFontSize,
  },
  primaryText: {
    fontSize: MISC.midFontSize,
    fontWeight: 500,
  },
  secondaryText: {
    color: COLORS.primaryDk,
  },
  secondary: {
    borderColor: COLORS.primary,
    borderWidth: 1,
    backgroundColor: COLORS.secondary,
  },
  container: {
    overflow: 'hidden',
    borderRadius: MISC.borderRadius,
  },
});

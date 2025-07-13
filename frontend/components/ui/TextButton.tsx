import { StyleSheet, Text, TouchableNativeFeedback, View } from 'react-native';
import { COLORS, MISC } from '@/constants/styles';
import { LinearGradient } from 'expo-linear-gradient';
import LoadingIndicator from '@/components/ui/LoadingIndicator';

interface Props {
  onPress: () => void;
  text: string;
  variant: 'primary' | 'secondary';
  style?: any;
  disabled?: boolean;
  isLoading?: boolean;
}

export default function TextButton({
  onPress,
  text,
  variant,
  style,
  disabled,
  isLoading = false,
}: Props) {
  if (variant === 'primary') {
    return (
      <LinearGradient
        colors={[COLORS.primary, COLORS.accent]}
        style={[styles.container, style, disabled ? styles.disabled : null]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}>
        <TouchableNativeFeedback onPress={onPress} disabled={disabled}>
          <View style={[styles.default]}>
            {isLoading && (
              <LoadingIndicator
                color={COLORS.background}
                size={'small'}></LoadingIndicator>
            )}
            <Text style={[styles.text, styles.primaryText]}>{text}</Text>
          </View>
        </TouchableNativeFeedback>
      </LinearGradient>
    );
  }

  return (
    <View style={[styles.container, style]}>
      <TouchableNativeFeedback onPress={onPress} disabled={disabled}>
        <View style={[styles.default, styles.secondary]}>
          {isLoading && (
            <LoadingIndicator
              color={COLORS.primary}
              size={'small'}></LoadingIndicator>
          )}
          <Text style={[styles.text, styles.secondaryText]}>{text}</Text>
        </View>
      </TouchableNativeFeedback>
    </View>
  );
}

const styles = StyleSheet.create({
  default: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: MISC.borderRadius,
    display: 'flex',
    flexDirection: 'row',
    gap: 14,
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
    gap: 8,
  },
  container: {
    overflow: 'hidden',
    borderRadius: MISC.borderRadius,
  },
  disabled: {
    filter: 'brightness(0.85)',
    opacity: 0.75,
  },
});

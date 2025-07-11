import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import IconButton from '@/components/ui/IconButton';
import { COLORS, LIB } from '@/constants/styles';
import GradientText from '@/components/ui/GradientText';

interface Props {
  text: string;
}

export default function RouteHeader({ text }: Props) {
  const goBack = () => {
    router.back();
  };

  return (
    <View style={styles.header}>
      <IconButton
        onPress={goBack}
        rippleColor={COLORS.secondary}
        iconName={'arrow-back-outline'}
        iconColor={COLORS.primary}
        iconSize={'mid'}
      />
      <GradientText colors={[COLORS.primary, COLORS.accent]} style={LIB.h2}>
        {text}
      </GradientText>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 20,
  },
  headerText: {},
});

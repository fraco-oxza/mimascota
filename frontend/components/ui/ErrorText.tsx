import { StyleSheet, Text, View } from 'react-native';
import { COLORS, MISC } from '@/constants/styles';

interface Props {
  message: string;
  testId: string;
}

export default function ErrorText({ message, testId }: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.text} testID={testId}>
        {message}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '65%',
    paddingVertical: 4,
  },
  text: {
    height: 'auto',
    fontSize: MISC.smallFontSize,
    color: COLORS.red,
  },
});

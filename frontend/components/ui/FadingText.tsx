import { StyleSheet, Text } from 'react-native';
import { COLORS, MISC } from '@/constants/styles';

interface Props {
  message: string;
  isVisible: boolean;
}

export default function FadingText({ message, isVisible }: Props) {
  if (!message) return null;

  return (
    <>
      {isVisible &&
        <Text style={styles.text}>{message}</Text>}
    </>
  );
}

const styles = StyleSheet.create({
  text: {
    fontSize: MISC.midFontSize,
    color: COLORS.gray,
    textAlign: 'center',
    marginTop: 5,
  },
});

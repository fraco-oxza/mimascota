import LoadingIndicator from '@/components/ui/LoadingIndicator';
import { COLORS, MISC } from '@/constants/styles';
import { StyleSheet, Text, View } from 'react-native';
import React from 'react';

interface Props {
  color?: string;
  size?: 'small' | 'large';
  text: string;
  style?: object;
}

export default function LoadingTextIndicator({
  color = COLORS.accent,
  size = 'large',
  text,
  style = {},
}: Props) {
  return (
    <View
      style={[
        style,
        styles.loadingContainer,
        size === 'small' ? { flexDirection: 'row' } : null,
      ]}>
      <LoadingIndicator color={color} size={size} />
      <Text style={styles.loadingText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    padding: 10,
    alignItems: 'center',
    display: 'flex',
    justifyContent: 'center',
    gap: 10,
  },
  loadingText: {
    fontSize: MISC.midFontSize,
    color: COLORS.gray,
  },
});

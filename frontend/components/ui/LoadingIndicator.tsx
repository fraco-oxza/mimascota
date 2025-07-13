import { COLORS } from '@/constants/styles';
import React from 'react';
import { ActivityIndicator } from 'react-native';

interface Props {
  color?: string;
  size?: 'small' | 'large';
}

export default function LoadingIndicator({
  color = COLORS.accent,
  size = 'large',
}: Props) {
  return <ActivityIndicator size={size} color={color} />;
}

import React, { ReactNode } from 'react';
import { Platform, SafeAreaView, ScrollView, StyleSheet } from 'react-native';
import { COLORS } from '@/constants/styles';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type DefaultLayoutProps = {
  children: ReactNode;
  padded?: boolean;
  style?: object;
};

export default function DefaultLayout({
                                        children,
                                        padded = true,
                                        style = {},
                                      }: DefaultLayoutProps) {
  const insets = useSafeAreaInsets();
  const TAB_BAR_HEIGHT = (Platform.OS === 'ios' ? 85 : 75) + insets.bottom;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={[styles.content, padded && styles.paddedContent, style]}
        contentContainerStyle={[{ paddingBottom: TAB_BAR_HEIGHT }]}>
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    flex: 1,
  },
  paddedContent: {
    paddingHorizontal: 16,
    paddingVertical: 24,
    paddingTop: 40,
  },
});

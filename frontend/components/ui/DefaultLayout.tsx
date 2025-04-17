import React, {ReactNode} from 'react';
import {SafeAreaView, StyleSheet, View} from 'react-native';
import {COLORS} from '@/constants/styles';

type DefaultLayoutProps = {
    children: ReactNode
    padded?: boolean
    style?: object
};

export default function DefaultLayout({
                                          children,
                                          padded = true,
                                          style = {}
                                      }: DefaultLayoutProps) {
    return (
        <SafeAreaView style={styles.container}>
            <View style={[
                styles.content,
                padded && styles.paddedContent,
                style
            ]}>
                {children}
            </View>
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
        paddingTop: 32,
    },
});
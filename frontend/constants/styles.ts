import {StyleSheet} from 'react-native';

export const COLORS = {
    primary: '#EB489A',
    primaryDk: '#D52A80',
    secondary: '#fee8ff',
    tertiary: '#f3e2ff',
    accent: '#9434E9',
    red: '#d92a2e',
    background: '#FFFFFF',
    base: '#FBFBFB',
    baseLt: '#FFFFFF',
    shadow: 'rgba(181,181,181,0.47)',
    fntOverPrimary: '#ffffff',
    placeHolderText: '#676767',
}

export const MISC = {
    borderRadius: 12,
    borderRounderRadius: 24,
    borderInnerRadius: 8,
    smallIconSize: 18,
    midIconSize: 24,
    largeIconSize: 32,
    smallFontSize: 15,
    midFontSize: 17,
    largeFontSize: 19,
    largerFontSize: 22,
}

export const LIB = StyleSheet.create({
    shadow: {
        boxShadow: '0 3 5 3 rgba(181,181,181,0.47)',
    },
    insetShadow: {
        boxShadow: 'inset 0 3 5 3 rgba(181,181,181,0.47)',
    },
    container: {
        minWidth: 300,
        padding: 24,
        backgroundColor: COLORS.base,
        borderRadius: MISC.borderRadius,
    },
    h1: {
        fontSize: 28,
        fontWeight: 600,
        textAlign: 'center',
    },
    h2: {
        fontSize: 24,
        fontWeight: 500,
        textAlign: 'center',
    }
})
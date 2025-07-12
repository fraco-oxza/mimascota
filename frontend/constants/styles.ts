import { StyleSheet } from 'react-native';

export const COLORS = {
  primary: '#EB489A',
  primaryDk: '#D52A80',
  secondary: '#fee8ff',
  tertiary: '#f3e2ff',
  accent: '#9434E9',
  red: '#d92a2e',
  lightRed: '#ff6c6c',
  background: '#FFFFFF',
  baseDk: '#F1F1F1',
  base: '#FBFBFB',
  baseLt: '#FFFFFF',
  basePink: '#fcf4f8',
  shadow: 'rgba(181,181,181,0.20)',
  accentShadow: 'rgba(147,52,231,0.47)',
  fntOverPrimary: '#ffffff',
  placeHolderText: '#676767',
  labelText: '#767676',
  gray: '#6D6D6D',
  transparent: 'transparent',
  foodText: '#af8a4b',
  eventContainer : '#F2D9F1',
  eventText: '#A052B0',
  healthContainer: '#F8D2D2',
  healthText: '#941515',
  ShowerContainer: '#D2EBFB',
  showerText: '#1D5B82',
  rideContainer: '#CFF8D2',
  rideText: '#207325',
  iconCircle: '#D682E0',
};

export const MISC = {
  borderRadius: 12,
  borderRounderRadius: 24,
  borderInnerRadius: 8,
  smallIconSize: 18,
  midIconSize: 24,
  largeIconSize: 32,
  largerIconSize: 48,
  largestIconSize: 64,
  smallFontSize: 15,
  minimumFontSize: 12,
  midFontSize: 17,
  largeFontSize: 19,
  largerFontSize: 22,
};

export const LIB = StyleSheet.create({
  shadow: {
    boxShadow: '0 3 5 3 rgba(181,181,181,0.20)',
  },
  accentShadow: {
    boxShadow: '0 0 10 5 rgba(147,52,231,0.30)',
  },
  insetShadow: {
    boxShadow: 'inset 0 3 5 3 rgba(181,181,181,0.20)',
  },
  container: {
    width: '100%',
    minWidth: 300,
    padding: 12,
    backgroundColor: COLORS.background,
    borderRadius: MISC.borderRadius,
    flexGrow: 1,
    flex: 1,
  },
  title: {
    fontSize: 48,
    fontWeight: 600,
    textAlign: 'center',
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
  },
});

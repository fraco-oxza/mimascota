import { Platform, StyleSheet, Text, View } from 'react-native';
import { COLORS, MISC } from '@/constants/styles';
import IconButton from '@/components/ui/IconButton';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type TabBarProps = {
  state: any;
  navigation: any;
};

export default function TabBar({ state, navigation }: TabBarProps) {
  const insets = useSafeAreaInsets();
  const TAB_BAR_HORIZONTAL_PADDING = insets.left + insets.right;

  return (
    <View
      style={[
        styles.tabBar,
        { paddingHorizontal: TAB_BAR_HORIZONTAL_PADDING },
      ]}>
      {['profile', 'index', 'pets', 'forum'].map(routeName => {
        const routeIndex = state.routes.findIndex(
          (route: { name: string }) => route.name === routeName,
        );

        if (routeIndex === -1) return null;

        const route = state.routes[routeIndex];
        const isFocused = state.index === routeIndex;

        const onPress = () => {
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });

          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate(route.name, route.params);
          }
        };

        const tabConfig = {
          index: {
            name: 'Inicio',
            iconName: 'home',
          },
          profile: {
            name: 'Perfil',
            iconName: 'person',
          },
          pets: {
            name: 'Mascotas',
            iconName: 'paw',
          },
          forum: {
            name: 'Foro',
            iconName: 'chatbubble',
          },
        };

        return (
          <View key={route.key} style={[styles.container]}>
            <View style={styles.androidButtonWrapper}>
              <IconButton
                onPress={onPress}
                iconName={
                  tabConfig[route.name as keyof typeof tabConfig].iconName
                }
                style={[isFocused ? styles.pressed : null, styles.tabButton]}
                rippleColor={COLORS.secondary}
                iconColor={COLORS.accent}
                android={Platform.OS === 'android'}
                iconSize={'mid'}
              />
            </View>
            <Text style={[styles.text, isFocused ? styles.textPressed : null]}>
              {tabConfig[route.name as keyof typeof tabConfig].name}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    flexDirection: 'row',
    height: 75,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    width: '100%',
    alignItems: 'center',
    borderColor: COLORS.base,
    borderWidth: 2,
    gap: 5,
  },
  pressed: {
    backgroundColor: COLORS.tertiary,
  },
  tabButton: {
    padding: 10,
    borderRadius: 50,
    width: 'auto',
    height: 'auto',
    overflow: 'hidden',
  },
  androidButtonWrapper: {
    borderRadius: 50,
    overflow: 'hidden',
  },
  text: {
    textTransform: 'capitalize',
    fontSize: MISC.smallFontSize,
    color: COLORS.placeHolderText,
    transform: [
      {
        translateY: '-15%',
      },
    ],
  },
  textPressed: {
    color: COLORS.accent,
  },
  container: {
    justifyContent: 'center',
    alignItems: 'center',
    width: 'auto',
    minWidth: 100,
    flexDirection: 'column',
    transform: [
      {
        translateY: '5%',
      },
    ],
  },
});

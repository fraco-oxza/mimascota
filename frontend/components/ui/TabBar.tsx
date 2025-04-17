import {Platform, StyleSheet, View} from "react-native";
import {COLORS} from "@/constants/styles";
import IconButton from "@/components/ui/IconButton";

type TabBar = {
    state: any,
    navigation: any,
}

export default function TabBar({state, navigation}: TabBar) {
    return (
        <View style={styles.tabBar}>
            {state.routes.map((route: any, index: any) => {
                if (!["index", "profile"].includes(route.name)) return;

                const isFocused = state.index === index;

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

                const iconName = route.name === 'profile' ? 'person' : 'home';

                return (
                    <View key={route.key} style={styles.androidButtonWrapper}>
                        <IconButton onPress={onPress} iconName={iconName}
                                    style={[isFocused ? styles.pressed : null, styles.tabButton]}
                                    rippleColor={COLORS.secondary} iconColor={COLORS.accent}
                                    android={Platform.OS === 'android'}/>
                    </View>
                );
            })}
        </View>
    )
}

const styles = StyleSheet.create({
    tabBar: {
        position: 'relative',
        flexDirection: 'row',
        height: 60,
        backgroundColor: COLORS.background,
        justifyContent: 'space-between',
        paddingHorizontal: 100,
        alignItems: 'center',
    },
    pressed: {
        backgroundColor: COLORS.secondary,
    },
    tabButton: {
        padding: 10,
        borderRadius: 50,
        overflow: 'hidden',
    },
    androidButtonWrapper: {
        borderRadius: 50,
        overflow: 'hidden',
    }
})
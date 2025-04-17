import {Platform, StyleSheet, TouchableNativeFeedback, TouchableOpacity, View} from "react-native";
import {COLORS, MISC} from "@/constants/styles";
import Ionicons from "@expo/vector-icons/Ionicons";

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

                if (Platform.OS === 'android') {
                    return (
                        <View key={route.key} style={styles.androidButtonWrapper}>
                            <TouchableNativeFeedback
                                onPress={onPress}
                                background={TouchableNativeFeedback.Ripple(COLORS.secondary, true)}
                                useForeground={true}
                            >
                                <View style={[isFocused ? styles.pressed : null, styles.tabButton]}>
                                    <Ionicons
                                        name={iconName}
                                        color={COLORS.accent}
                                        size={MISC.largeIconSize}
                                    />
                                </View>
                            </TouchableNativeFeedback>
                        </View>
                    );
                } else {
                    return (
                        <TouchableOpacity
                            key={route.key}
                            onPress={onPress}
                            style={[isFocused ? styles.pressed : null, styles.tabButton]}
                            activeOpacity={0.7}
                        >
                            <Ionicons
                                name={iconName}
                                color={COLORS.accent}
                                size={MISC.largeIconSize}
                            />
                        </TouchableOpacity>
                    );
                }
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
        borderRadius: 50, // Using a number instead of '50%' for better compatibility
        overflow: 'hidden',
    },
    androidButtonWrapper: {
        borderRadius: 50,
        overflow: 'hidden',
    }
})
import {Platform, StyleSheet, Text, View} from "react-native";
import {COLORS, MISC} from "@/constants/styles";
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

                const nameDict = {index: 'Inicio', profile: 'Perfil'};

                return (
                    <View key={route.key} style={styles.container}>
                        <View style={styles.androidButtonWrapper}>
                            <IconButton onPress={onPress} iconName={iconName}
                                        style={[isFocused ? styles.pressed : null, styles.tabButton]}
                                        rippleColor={COLORS.secondary} iconColor={COLORS.accent}
                                        android={Platform.OS === 'android'} iconSize={'mid'}/>
                        </View>
                        <Text
                            style={[styles.text, isFocused ? styles.textPressed : null]}>{nameDict[route.name as keyof typeof nameDict]}</Text>
                    </View>
                );
            })}
        </View>
    )
}

const styles = StyleSheet.create({
    tabBar: {
        flexDirection: 'row',
        height: 75,
        backgroundColor: COLORS.background,
        justifyContent: 'space-between',
        paddingHorizontal: 100,
        alignItems: 'center',
        borderColor: COLORS.base,
        borderWidth: 2,
    },
    pressed: {
        backgroundColor: COLORS.tertiary,
    },
    tabButton: {
        padding: 10,
        borderRadius: 50,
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
        transform: [{
            translateY: '-15%'
        }]
    },
    textPressed: {
        color: COLORS.accent
    },
    container: {
        justifyContent: 'center',
        alignItems: 'center',
        width: 'auto',
        flexDirection: 'column',
        transform: [{
            translateY: '5%'
        }]
    }
})
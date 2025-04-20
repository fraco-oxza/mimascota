import {StyleSheet, TouchableNativeFeedback, TouchableOpacity, View} from "react-native";
import {MISC} from "@/constants/styles";
import Ionicons from "@expo/vector-icons/Ionicons";

interface Props {
    onPress: () => void
    rippleColor: string
    iconName: string
    style?: any
    iconColor: string
    android?: boolean
    iconSize?: 'small' | 'mid' | 'large'
}

export default function IconButton({
                                       onPress,
                                       rippleColor,
                                       iconName,
                                       style,
                                       iconColor,
                                       android = true,
                                       iconSize = 'large'
                                   }: Props) {
    const iconSizeP = iconSize === 'small' ? MISC.smallIconSize : iconSize === 'mid' ? MISC.midIconSize : MISC.largeIconSize;

    if (android) {
        return (
            <TouchableNativeFeedback
                onPress={onPress}
                background={TouchableNativeFeedback.Ripple(rippleColor, true)}
                useForeground={true}
            >
                <View style={[style, styles.container]}>
                    <Ionicons
                        name={iconName}
                        color={iconColor}
                        size={iconSizeP}
                    />
                </View>
            </TouchableNativeFeedback>
        )
    }

    return (
        <TouchableOpacity
            onPress={onPress}
            style={style}
            activeOpacity={0.7}
        >
            <Ionicons
                name={iconName}
                color={iconColor}
                size={iconSizeP}
            />
        </TouchableOpacity>
    )
}

const styles = StyleSheet.create({
    container: {
        justifyContent: "center",
        alignItems: 'center',
        aspectRatio: 1
    }
})
import {TouchableNativeFeedback, TouchableOpacity, View} from "react-native";
import {MISC} from "@/constants/styles";
import Ionicons from "@expo/vector-icons/Ionicons";

interface Props {
    onPress: () => void
    rippleColor: string
    iconName: string
    style?: any
    iconColor: string
    android?: boolean
}

export default function IconButton({onPress, rippleColor, iconName, style, iconColor, android = true}: Props) {
    if (android) {
        return (
            <TouchableNativeFeedback
                onPress={onPress}
                background={TouchableNativeFeedback.Ripple(rippleColor, true)}
                useForeground={true}
            >
                <View style={style}>
                    <Ionicons
                        name={iconName}
                        color={iconColor}
                        size={MISC.largeIconSize}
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
                size={MISC.largeIconSize}
            />
        </TouchableOpacity>
    )
}
import {StyleSheet, Text, TouchableNativeFeedback, View} from "react-native";
import {COLORS, MISC} from "@/constants/styles";
import {LinearGradient} from "expo-linear-gradient";

interface Props {
    onPress: () => void
    text: string
    variant: 'primary' | 'secondary'
}

export default function TextButton({onPress, text, variant}: Props) {
    if (variant === 'primary') {
        return (
            <LinearGradient colors={[COLORS.primary, COLORS.accent]} style={styles.container}
                            start={{x: 0, y: 0}} end={{x: 1, y: 0}}>
                <TouchableNativeFeedback
                    onPress={onPress}
                >
                    <View style={[styles.default]}>
                        <Text style={[styles.text, styles.primaryText]}>{text}</Text>
                    </View>
                </TouchableNativeFeedback>
            </LinearGradient>
        )
    }

    return (
        <View style={styles.container}>
            <TouchableNativeFeedback
                onPress={onPress}
            >
                <View style={[styles.default, styles.secondary]}>
                    <Text style={[styles.text, styles.secondaryText]}>{text}</Text>
                </View>
            </TouchableNativeFeedback>
        </View>
    )
}

const styles = StyleSheet.create({
    default: {
        justifyContent: "center",
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 12,
        borderRadius: MISC.borderRadius,
    },
    text: {
        color: 'white',
        fontSize: MISC.smallFontSize
    },
    primaryText: {
        fontSize: MISC.midFontSize,
        fontWeight: 500,
    },
    secondaryText: {
        color: COLORS.primaryDk,
    },
    secondary: {
        borderColor: COLORS.primary,
        borderWidth: 1,
        backgroundColor: COLORS.secondary,
    },
    container: {
        overflow: 'hidden',
        borderRadius: MISC.borderRadius,
    }
})
import {StyleSheet, View} from "react-native";
import IconButton from "@/components/ui/IconButton";
import {COLORS, LIB} from "@/constants/styles";
import GradientText from "@/components/ui/GradientText";
import React from "react";
import {router} from "expo-router";

export default function PetRegisterHeader() {
    const goBack = () => {
        router.replace(
            {
                pathname: `/`,
            });
    }


    return (
        <View style={styles.header}>
            <IconButton onPress={goBack} rippleColor={COLORS.secondary} iconName={'arrow-back-outline'}
                        iconColor={COLORS.primary}/>
            <GradientText colors={[COLORS.primary, COLORS.accent]} style={LIB.h2}>Añadir nueva
                mascota</GradientText>
        </View>

    )
}

const styles = StyleSheet.create({
        header: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 10
        },
        headerText: {}
    }
)
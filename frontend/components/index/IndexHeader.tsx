import {StyleSheet, Text, View} from "react-native";
import GradientText from "@/components/ui/GradientText";
import {COLORS, LIB, MISC} from "@/constants/styles";
import TextButton from "@/components/ui/TextButton";
import React from "react";
import {router} from "expo-router";

export default function IndexHeader() {
    const goToPetRegister = () => {
        router.replace(
            {
                pathname: `/pet-register`,
            });
    }

    return (
        <View style={styles.container}>
            <View style={styles.texts}>
                <GradientText colors={[COLORS.primary, COLORS.accent]}
                              style={LIB.h1}>MiMascota</GradientText>
                <Text style={styles.subText}>Tu asistente de mascotas</Text>
            </View>
            <TextButton onPress={goToPetRegister} text={'Añadir mascota'} variant={'primary'}/>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 10
    },
    texts: {
        justifyContent: 'center',
        alignItems: 'flex-start',
    },
    subText: {
        color: COLORS.placeHolderText,
        fontSize: MISC.smallFontSize,
    }
})
import {InputModeOptions, StyleSheet, Text, TextInput, View} from "react-native";
import {COLORS, MISC} from "@/constants/styles";
import React from "react";

type InputField = {
    label: string,
    placeholder: string,
    isSecure?: boolean,
    inputMode?: 'none' | 'text' | 'email' | 'decimal' | 'numeric' | 'tel' | 'url',
    value: any,
    setValue: React.Dispatch<React.SetStateAction<any>>,
    small?: boolean,
    editable?: boolean,
}

export default function InputField({
                                       label,
                                       placeholder,
                                       inputMode,
                                       isSecure = false,
                                       value,
                                       setValue,
                                       small = false,
                                       editable = true
                                   }: InputField) {
    const inputModeText = (inputMode ?? 'text') as InputModeOptions;

    return (
        <View style={styles.container}>
            <Text style={styles.label}>{label}</Text>
            <TextInput placeholder={placeholder} inputMode={inputModeText}
                       style={[styles.textField, small ? styles.smallField : null]} maxLength={40}
                       secureTextEntry={isSecure} value={value} onChangeText={setValue} editable={editable}/>
        </View>
    )
}

const styles = StyleSheet.create({
    textField: {
        width: 325,
        backgroundColor: COLORS.baseLt,
        borderRadius: MISC.borderInnerRadius,
        borderColor: COLORS.primary,
        borderWidth: 1,
        height: 45,
        fontSize: MISC.smallFontSize,
        lineHeight: MISC.smallFontSize,
        paddingLeft: 10,
        paddingTop: 0,
        paddingBottom: 0,
        marginTop: 5,
    },
    smallField: {
        width: 150
    },
    container: {
        width: '100%'
    },
    label: {
        fontSize: MISC.midFontSize,
    }
})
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
    errorMsg?: string
    optional?: boolean,
}

export default function InputField({
                                       label,
                                       placeholder,
                                       inputMode,
                                       isSecure = false,
                                       value,
                                       setValue,
                                       small = false,
                                       editable = true,
                                       errorMsg,
                                       optional = false
                                   }: InputField) {
    const inputModeText = (inputMode ?? 'text') as InputModeOptions;

    return (
        <View style={styles.container}>
            <View style={styles.labelContainer}>
                <Text style={styles.label}>{label}</Text>
                {optional && <Text style={styles.optional}>(Opcional)</Text>}
            </View>
            <TextInput placeholder={placeholder} inputMode={inputModeText}
                       style={[styles.textField, small ? styles.smallField : null]} maxLength={40}
                       secureTextEntry={isSecure} value={value} onChangeText={setValue} editable={editable}/>
            {errorMsg && <Text style={styles.errorText}>{errorMsg}</Text>}
        </View>
    )
}

const styles = StyleSheet.create({
    textField: {
        width: '100%',
        backgroundColor: COLORS.baseLt,
        borderRadius: MISC.borderInnerRadius,
        borderColor: COLORS.primary,
        borderWidth: 1,
        height: 45,
        fontSize: MISC.smallFontSize,
        paddingLeft: 10,
        paddingTop: 0,
        paddingBottom: 0,
        marginTop: 5,
    },
    smallField: {
        width: '50%'
    },
    container: {
        width: '100%'
    },
    label: {
        fontSize: MISC.midFontSize,
    },
    errorText: {
        marginLeft: 'auto',
        color: COLORS.red,
        fontSize: MISC.smallFontSize,
        marginTop: 1,
    },
    optional: {
        fontSize: MISC.smallFontSize,
        color: COLORS.placeHolderText,
    },
    labelContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'flex-start',
        gap: 5
    }
})
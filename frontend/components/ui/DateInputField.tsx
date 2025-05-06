import React, {useState} from 'react';
import {Platform, StyleSheet, Text, TextInput, TouchableOpacity, View} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import Ionicons from '@expo/vector-icons/Ionicons';
import {COLORS, MISC} from "@/constants/styles";

interface DatePickerFieldProps {
    label: string
    value: Date | null
    setValue: React.Dispatch<React.SetStateAction<Date | null>>
    placeholder?: string
    errorMsg?: string
    optional?: boolean
}

export default function DatePickerField({
                                            label,
                                            value,
                                            setValue,
                                            placeholder = 'dd / mm / aaaa',
                                            errorMsg,
                                            optional = false,
                                        }: DatePickerFieldProps) {
    const [showPicker, setShowPicker] = useState(false);

    const handleOpenPicker = () => {
        setShowPicker(true);
    };

    const handleDateChange = (event: any, selectedDate?: Date) => {
        const currentDate = selectedDate || value;

        if (Platform.OS === 'android') {
            setShowPicker(false);
        }

        setValue(currentDate);
    };

    const formatDate = (date: Date | null) => {
        if (!date) return '';

        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const year = date.getFullYear();

        return `${day}/${month}/${year}`;
    };

    return (
        <View style={styles.container}>
            <View style={styles.labelContainer}>
                <Text style={styles.label}>{label}</Text>
                {optional && <Text style={styles.optional}>(Opcional)</Text>}
            </View>
            <View style={styles.inputContainer}>
                <TouchableOpacity
                    style={styles.input}
                    onPress={handleOpenPicker}
                    activeOpacity={0.7}
                >
                    <TextInput
                        style={styles.textInput}
                        value={value ? formatDate(value) : ''}
                        placeholder={placeholder}
                        editable={false}
                    />

                    <Ionicons
                        name="calendar-outline"
                        size={24}
                        color="#666"
                        style={styles.icon}
                    />
                </TouchableOpacity>
            </View>

            {showPicker && (
                <DateTimePicker
                    value={value || new Date()}
                    mode="date"
                    display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                    onChange={handleDateChange}
                    style={{backgroundColor: COLORS.accent}}
                />
            )}
            {errorMsg && <Text style={styles.errorText}>{errorMsg}</Text>}
        </View>
    );
}

const styles = StyleSheet.create({
    label: {
        fontSize: MISC.midFontSize,
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        width: 325
    },
    input: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderWidth: 1,
        backgroundColor: COLORS.baseLt,
        borderRadius: MISC.borderInnerRadius,
        borderColor: COLORS.primary,
        paddingHorizontal: 10,
        height: 45,
        flex: 1,
    },
    textInput: {
        fontSize: MISC.midFontSize,

    },
    icon: {
        marginLeft: 10,
    },
    iOSPicker: {
        width: '100%',
    },
    container: {
        width: '100%',

    },
    optional: {
        fontSize: MISC.smallFontSize,
        color: COLORS.placeHolderText,
    },
    labelContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'flex-start',
        gap: 5,
        marginBottom: 5,

    },
    errorText: {
        marginLeft: 'auto',
        color: COLORS.red,
        fontSize: MISC.smallFontSize,
        marginTop: 1,
    },
});
import {LinearGradient} from "expo-linear-gradient";
import {COLORS, MISC} from "@/constants/styles";
import IconButton from "@/components/ui/IconButton";
import {Image, StyleSheet, View} from "react-native";
import React from "react";
import * as ImagePicker from "expo-image-picker";

interface Props {
    value: string | null
    setValue: React.Dispatch<React.SetStateAction<string | null>>,
}

export default function PetImagePicker({setValue, value}: Props) {
    const pickImage = async () => {
        let result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images'],
            allowsEditing: true,
            aspect: [1, 1],
            quality: 1,
        });

        if (!result.canceled) {
            setValue(result.assets[0].uri);
        }
    };

    const removeImage = () => {
        setValue(null);
    };

    if (value === null) {
        return (
            <>
                <LinearGradient colors={[COLORS.primary, COLORS.accent]} style={styles.uploadImage}
                                start={{x: 0, y: 0}} end={{x: 1, y: 0}}>
                    <IconButton onPress={pickImage} rippleColor={COLORS.secondary} iconName={'camera'}
                                iconColor={COLORS.background}
                                style={styles.uploadImageButton}/>
                    <View style={styles.uploadImageFirstCircle}></View>
                    <View style={styles.uploadImageSecondCircle}></View>
                </LinearGradient>
            </>
        )
    }

    return (
        <LinearGradient colors={[COLORS.primary, COLORS.accent]} style={styles.uploadImage} start={{x: 0, y: 0}}
                        end={{x: 1, y: 0}}>
            <Image source={{uri: value}} style={styles.uploadedImage}/>
            <View style={styles.buttonContainer}>
                <IconButton onPress={pickImage} rippleColor={COLORS.baseLt} iconName={'pencil'}
                            iconColor={COLORS.primary} style={styles.buttonStyle} iconSize={'mid'}/>
                <IconButton onPress={removeImage} rippleColor={COLORS.baseLt} iconName={'close-outline'}
                            iconColor={COLORS.red} style={styles.buttonStyle}/>
            </View>

        </LinearGradient>

    )
}

const styles = StyleSheet.create({
        uploadImage: {
            backgroundColor: COLORS.accent,
            width: '100%',
            justifyContent: 'center',
            alignItems: 'center',
            height: 145,
            borderRadius: MISC.borderRadius,
            zIndex: 0,
            overflow: 'hidden'
        },
        uploadImageFirstCircle: {
            backgroundColor: COLORS.secondary,
            width: 80,
            height: 80,
            borderRadius: '50%',
            position: 'absolute',
            zIndex: 2,
            opacity: 0.6,
        },
        uploadImageSecondCircle: {
            backgroundColor: COLORS.tertiary,
            width: 120,
            height: 120,
            borderRadius: '50%',
            position: 'absolute',
            zIndex: 1,
            opacity: 0.5,

        },
        uploadImageButton: {
            width: 140,
            zIndex: 3,
        },
        uploadedImage: {
            width: 125,
            height: 125,
            borderRadius: 125,
        },
        buttonStyle: {
            backgroundColor: COLORS.baseLt,
            borderRadius: MISC.borderRounderRadius,
            padding: 5,
        },
        buttonContainer: {
            flexDirection: 'row',
            gap: 15,
            position: 'absolute',
            transform: [
                {translateX: '70%'},
                {translateY: '90%'},
            ]
        }
    }
)
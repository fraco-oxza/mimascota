import {StyleSheet, View} from 'react-native';
import React, {useCallback, useState} from "react";
import DefaultLayout from "@/components/ui/DefaultLayout";
import PetRegisterHeader from "@/components/pet-register/Header";
import {COLORS, LIB, MISC} from "@/constants/styles";
import InputField from "@/components/ui/InputField";
import DateField from "@/components/ui/DateInputField";
import ImagePicker from "@/components/pet-register/PetImagePicker";
import PetTypeInput from "@/components/pet-register/PetTypeInput";
import TextButton from "@/components/ui/TextButton";
import {useFocusEffect} from "expo-router";

export default function PetRegisterScreen() {
    const [petName, setPetName] = useState<string>("");
    const [petBreed, setPetBreed] = useState<string>("");
    const [petChipNum, setPetChipNum] = useState<string>("");
    const [secondRegisterStep, setSecondRegisterStep] = useState<boolean>(false);
    const [birthdate, setBirthdate] = useState<Date | null>(null);
    const [image, setImage] = useState<string | null>(null);
    const [petType, setPetType] = useState<string>("");
    const [weight, setWeight] = useState<number>(0.0);

    useFocusEffect(
        useCallback(() => {
            setPetName("");
            setPetBreed("");
            setPetChipNum("");
            setBirthdate(null);
            setImage(null);
            setPetType("");
            setWeight(0.0);
            setSecondRegisterStep(false);
        }, [])
    );

    const handleFirstStep = () => {
        setSecondRegisterStep(true);
        //Rest of the logic...
    }

    const handleSecondStep = () => {
        //Logic
    }

    const goBackFirstStep = () => {
        setSecondRegisterStep(false);
    }

    if (!secondRegisterStep) {
        return (
            <DefaultLayout>
                <PetRegisterHeader/>
                <View style={[LIB.container, LIB.shadow, styles.form]}>
                    <ImagePicker setValue={setImage} value={image}/>
                    <InputField label={'Nombre de la mascota'} placeholder={'Ingresa nombre de tu mascota'}
                                value={petName}
                                setValue={setPetName}/>
                    <PetTypeInput setValue={setPetType} value={petType}/>
                    <InputField label={'Raza'} placeholder={'Ingresa la raza'} value={petBreed}
                                setValue={setPetBreed}/>
                    <TextButton onPress={handleFirstStep} text={'Siguiente'} variant={'secondary'}/>
                </View>
            </DefaultLayout>
        );
    }

    return (
        <DefaultLayout>
            <PetRegisterHeader/>
            <View style={[LIB.container, LIB.shadow, styles.form]}>
                <InputField label={'Número de microchip'} placeholder={'Ingresa número de chip'} value={petChipNum}
                            setValue={setPetChipNum}/>
                <InputField label={'Peso'} placeholder={'0.0 kilos'} value={weight} setValue={setWeight}
                            inputMode={'numeric'}/>
                <DateField label={'Cumpleaños'} value={birthdate} setValue={setBirthdate}/>
                <TextButton onPress={handleSecondStep} text={'Añadir mascota'} variant={'primary'}/>
                <TextButton onPress={goBackFirstStep} text={'Volver'} variant={'secondary'}/>

            </View>
        </DefaultLayout>
    )
}

const styles = StyleSheet.create({
        uploadImage: {
            backgroundColor: COLORS.accent,
            width: '100%',
            justifyContent: 'center',
            alignItems: 'center',
            height: 100,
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
        },
        uploadImageSecondCircle: {
            backgroundColor: COLORS.tertiary,
            width: 120,
            height: 120,
            borderRadius: '50%',
            position: 'absolute',
            zIndex: 1,
        },
        uploadImageButton: {
            width: 140,
            zIndex: 3,
        },
        form: {
            marginTop: 50,
            alignItems: "center",
            gap: 20,
        }
    }
)
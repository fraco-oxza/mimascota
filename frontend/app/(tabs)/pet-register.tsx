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
import {FirstStepPetRegisterSchema, SecondStepPetRegisterSchema} from "@/constants/schemas";

export default function PetRegisterScreen() {
    const [image, setImage] = useState<string | null>(null);
    const [petName, setPetName] = useState<string>("");
    const [petType, setPetType] = useState<string>("");
    const [petBreed, setPetBreed] = useState<string>("");
    const [petChipNum, setPetChipNum] = useState<string>("");
    const [secondRegisterStep, setSecondRegisterStep] = useState<boolean>(false);
    const [weight, setWeight] = useState<number>(0.0);
    const [birthdate, setBirthdate] = useState<Date | null>(null);

    const [petNameError, setPetNameError] = useState<string>("");
    const [petTypeError, setPetTypeError] = useState<string>("");
    const [petBreedError, setPetBreedError] = useState<string>("");
    const [petChipError, setPetChipError] = useState<string>("");
    const [petWeightError, setPetWeightError] = useState<string>("");
    const [petBirthdateError, setPetBirthdateError] = useState<string>("");
    const [error, setError] = useState<boolean>(false);

    useFocusEffect(
        useCallback(() => {
            cleanAllErrors();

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

    const cleanAllErrors = () => {
        setPetNameError("");
        setPetTypeError("");
        setPetBreedError("");
        setPetChipError("");
        setPetWeightError("");
        setPetBirthdateError("");
        setError(false);
    }

    const handleFirstStep = () => {
        cleanAllErrors();

        const validateFields = FirstStepPetRegisterSchema.safeParse({
            name: petName,
            type: petType,
            breed: petBreed,
        })

        if (!validateFields.success) {
            const errors = validateFields.error.flatten().fieldErrors;

            setError(true);

            if (errors.name) setPetNameError(errors.name[0]);
            if (errors.type) setPetTypeError(errors.type[0]);
            if (errors.breed) setPetBreedError(errors.breed[0]);

            return;
        }

        setSecondRegisterStep(true);
    }

    const handleSecondStep = () => {
        cleanAllErrors();

        const validateFields = SecondStepPetRegisterSchema.safeParse({
            microchip: petChipNum,
            weight: weight,
            birthdate: birthdate,
        })

        if (!validateFields.success) {
            const errors = validateFields.error.flatten().fieldErrors;

            setError(true);

            if (errors.microchip) setPetChipError(errors.microchip[0]);
            if (errors.weight) setPetWeightError(errors.weight[0]);
            if (errors.birthdate) setPetBirthdateError(errors.birthdate[0]);

            return;
        }

        if (!error) {
            //API call
        }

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
                                setValue={setPetName} errorMsg={petNameError}/>
                    <PetTypeInput setValue={setPetType} value={petType} errorMsg={petTypeError}/>
                    <InputField label={'Raza'} placeholder={'Ingresa la raza'} value={petBreed}
                                setValue={setPetBreed} errorMsg={petBreedError} optional={true}/>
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
                            setValue={setPetChipNum} errorMsg={petChipError} optional={true}/>
                <InputField label={'Peso'} placeholder={'0.0 kilos'} value={weight} setValue={setWeight}
                            inputMode={'numeric'} errorMsg={petWeightError}/>
                <DateField label={'Cumpleaños'} value={birthdate} setValue={setBirthdate} errorMsg={petBirthdateError}
                           optional={true}/>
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
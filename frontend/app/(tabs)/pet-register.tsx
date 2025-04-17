import {StyleSheet, Text, View} from 'react-native';
import React from "react";
import DefaultLayout from "@/components/ui/DefaultLayout";
import PetRegisterHeader from "@/components/pet-register/Header";
import {COLORS, LIB} from "@/constants/styles";
import InputField from "@/components/ui/InputField";

export default function PetRegisterScreen() {
    const [petName, setPetName] = React.useState<string>("");
    const [petBreed, setPetBreed] = React.useState<string>("");
    const [petChipNum, setPetChipNum] = React.useState<string>("");

    return (
        <DefaultLayout>
            <PetRegisterHeader/>
            <View style={[LIB.container, LIB.shadow, styles.form]}>
                <View style={styles.uploadImage}>

                    <Text>Subir foto</Text>
                </View>
                <InputField label={'Nombre de la mascota'} placeholder={'Ingresa nombre de tu mascota'} value={petName}
                            setValue={setPetName}/>
                <InputField label={'Raza'} placeholder={'Ingresa la raza'} value={petBreed}
                            setValue={setPetBreed}/>
                <InputField label={'Número de microchip'} placeholder={'Ingresa número de chip'} value={petChipNum}
                            setValue={setPetChipNum}/>
            </View>
        </DefaultLayout>
    );
}

const styles = StyleSheet.create({
        uploadImage: {
            backgroundColor: COLORS.accent,
        },
        form: {
            alignItems: "center",
            gap: 20,
        }
    }
)
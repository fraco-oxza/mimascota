import {StyleSheet, Text, View} from "react-native";
import PetTypeButton from "@/components/pet-register/PetTypeButton";
import {Bird, Cat, Dog, Fish, PawPrint, Rat, Turtle} from "lucide-react-native";
import {COLORS, MISC} from "@/constants/styles";
import {PET_TYPES} from "@/constants/types";
import React from "react";

interface Props {
    value: string
    setValue: (value: string) => void
    errorMsg?: string
}

export default function PetTypeInput({value, setValue, errorMsg}: Props) {
    return (
        <View style={styles.container}>
            <Text style={styles.label}>Tipo de mascota</Text>
            <View style={styles.buttonsContainer}>
                {Object.entries(PET_TYPES).map(([key, enumValue]) => {
                        let icon;

                        switch (enumValue) {
                            case PET_TYPES.DOG: {
                                icon = <Dog color={COLORS.primary} size={MISC.midIconSize}/>
                                break;
                            }
                            case PET_TYPES.CAT: {
                                icon = <Cat color={COLORS.primary} size={MISC.midIconSize}/>
                                break;
                            }
                            case PET_TYPES.FISH: {
                                icon = <Fish color={COLORS.primary} size={MISC.midIconSize}/>
                                break;
                            }
                            case PET_TYPES.BIRD: {
                                icon = <Bird color={COLORS.primary} size={MISC.midIconSize}/>
                                break;
                            }
                            case PET_TYPES.REPTILE: {
                                icon = <Turtle color={COLORS.primary} size={MISC.midIconSize}/>
                                break;
                            }
                            case PET_TYPES.RODENT: {
                                icon = <Rat color={COLORS.primary} size={MISC.midIconSize}/>
                                break;
                            }
                            default: {
                                icon = <PawPrint color={COLORS.primary} size={MISC.midIconSize}/>;
                            }
                        }

                        return (<PetTypeButton icon={icon} name={enumValue} setValue={setValue} key={key}
                                               isSelected={key === value} value={key}/>)
                    }
                )}
            </View>
            {errorMsg && <Text style={styles.errorText}>{errorMsg}</Text>}
        </View>

    )
}

const styles = StyleSheet.create({
    buttonsContainer: {
        width: '100%',
        flexDirection: 'row',
        flexWrap: 'wrap',
        rowGap: 10,
        columnGap: 12,
        marginTop: 5,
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
    }
})

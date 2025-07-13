import { StyleSheet, View } from 'react-native';
import React, { useCallback, useState } from 'react';
import DefaultLayout from '@/components/ui/DefaultLayout';
import PetRegisterHeader from '@/components/ui/RouteHeader';
import { COLORS, LIB, MISC } from '@/constants/styles';
import InputField from '@/components/ui/InputField';
import DateField from '@/components/ui/DateInputField';
import ImagePicker from '@/components/pet-register/PetImagePicker';
import TextButton from '@/components/ui/TextButton';
import { router, useFocusEffect } from 'expo-router';
import {
  FirstStepPetRegisterSchema,
  SecondStepPetRegisterSchema,
} from '@/constants/schemas';
import PetTypeInput from '@/components/pet-register/PetTypeInput';
import { useAuthContext } from '@/contexts/AuthContext';
import useFadingText from '@/hooks/useFadingText';
import FadingText from '@/components/ui/FadingText';
import { createPet, uploadPetImage } from '@/lib/api';
import { Pet, PET_TYPES } from '@/constants/types';
import { ImagePickerAsset } from 'expo-image-picker';

export default function PetRegisterScreen() {
  const [imageAsset, setImageAsset] = useState<ImagePickerAsset | undefined>(
    undefined,
  );
  const [petName, setPetName] = useState<string>('');
  const [petType, setPetType] = useState<string>('');
  const [petBreed, setPetBreed] = useState<string>('');
  const [petChipNum, setPetChipNum] = useState<string>('');
  const [secondRegisterStep, setSecondRegisterStep] = useState<boolean>(false);
  const [weight, setWeight] = useState<number>(0.0);
  const [birthdate, setBirthdate] = useState<Date | undefined>(undefined);
  const [petNameError, setPetNameError] = useState<string>('');
  const [petTypeError, setPetTypeError] = useState<string>('');
  const [petBreedError, setPetBreedError] = useState<string>('');
  const [petChipError, setPetChipError] = useState<string>('');
  const [petWeightError, setPetWeightError] = useState<string>('');
  const [petBirthdateError, setPetBirthdateError] = useState<string>('');
  const { token, setToken } = useAuthContext();
  const { message, isVisible, showMessage } = useFadingText(2500);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  useFocusEffect(
    useCallback(() => {
      cleanAllErrors();

      setPetName('');
      setPetBreed('');
      setPetChipNum('');
      setBirthdate(undefined);
      setImageAsset(undefined);
      setPetType('');
      setWeight(0.0);
      setSecondRegisterStep(false);
    }, []),
  );

  const cleanAllErrors = () => {
    setPetNameError('');
    setPetTypeError('');
    setPetBreedError('');
    setPetChipError('');
    setPetWeightError('');
    setPetBirthdateError('');
  };

  const handleFirstStep = () => {
    cleanAllErrors();

    const validateFields = FirstStepPetRegisterSchema.safeParse({
      name: petName,
      type: petType,
      breed: petBreed,
    });

    if (!validateFields.success) {
      const errors = validateFields.error.flatten().fieldErrors;

      if (errors.name) setPetNameError(errors.name[0]);
      if (errors.type) setPetTypeError(errors.type[0]);
      if (errors.breed) setPetBreedError(errors.breed[0]);

      return;
    }

    setSecondRegisterStep(true);
  };

  const handleSecondStep = async () => {
    cleanAllErrors();
    setIsLoading(true);

    const validateFields = SecondStepPetRegisterSchema.safeParse({
      microchip: petChipNum,
      weight: weight,
      birthdate: birthdate,
    });

    if (!validateFields.success) {
      const errors = validateFields.error.flatten().fieldErrors;

      if (errors.microchip) setPetChipError(errors.microchip[0]);
      if (errors.weight) setPetWeightError(errors.weight[0]);
      if (errors.birthdate) setPetBirthdateError(errors.birthdate[0]);

      setIsLoading(false);
      return;
    }

    // Upload pet image
    let imageUUId = undefined;

    if (imageAsset) {
      const formData = new FormData();

      formData.append('image', {
        uri: imageAsset.uri,
        name:
          imageAsset.fileName || imageAsset.uri.split('/').pop() || 'image.jpg',
        type: imageAsset.mimeType || 'image/jpeg',
      } as any);

      const response = await uploadPetImage(token, formData);

      if (response.error || !response.data?.success) {
        setIsLoading(false);
        return;
      }

      imageUUId = response.data?.imageId;
    }

    const newPet: Pet = {
      name: petName,
      birthday: birthdate?.toString(),
      petType: petType as unknown as typeof PET_TYPES,
      breed: petBreed,
      weight: weight,
      chipNumber: petChipNum,
      photoUrl: imageUUId,
      photo: imageUUId,
    };

    const { data, error, statusCode } = await createPet(newPet, token);

    if (statusCode === 401 || statusCode === 403) {
      setToken('');
      setIsLoading(false);
      return;
    }

    if (error || data === null) {
      showMessage(error);
      setIsLoading(false);
      return;
    }

    router.replace('/');
    setIsLoading(false);
  };

  const goBackFirstStep = () => {
    setSecondRegisterStep(false);
  };

  return (
    <DefaultLayout>
      <PetRegisterHeader text={'Añadir nueva mascota'} />
      <View style={[LIB.container, LIB.shadow, styles.form]}>
        {!secondRegisterStep ? (
          <>
            <ImagePicker setValue={setImageAsset} value={imageAsset} />
            <InputField
              label={'Nombre de la mascota'}
              placeholder={'Ingresa nombre de tu mascota'}
              value={petName}
              setValue={setPetName}
              errorMsg={petNameError}
            />
            <PetTypeInput
              setValue={setPetType}
              value={petType}
              errorMsg={petTypeError}
            />
            <InputField
              label={'Raza'}
              placeholder={'Ingresa la raza'}
              value={petBreed}
              setValue={setPetBreed}
              errorMsg={petBreedError}
              optional={true}
            />
            <TextButton
              onPress={handleFirstStep}
              text={'Siguiente'}
              variant={'secondary'}
            />
          </>
        ) : (
          <>
            <InputField
              label={'Número de microchip'}
              placeholder={'Ingresa número de chip'}
              value={petChipNum}
              setValue={setPetChipNum}
              errorMsg={petChipError}
              optional={true}
            />
            <InputField
              label={'Peso'}
              placeholder={'0.0 kilos'}
              value={weight}
              setValue={setWeight}
              inputMode={'numeric'}
              errorMsg={petWeightError}
            />
            <DateField
              label={'Cumpleaños'}
              value={birthdate}
              setValue={setBirthdate}
              errorMsg={petBirthdateError}
              optional={true}
            />

            <FadingText message={message} isVisible={isVisible} />

            <TextButton
              onPress={handleSecondStep}
              text={isLoading ? 'Añadiendo mascota...' : 'Añadir mascota'}
              variant={'primary'}
              disabled={isLoading}
              isLoading={isLoading}
            />
            <TextButton
              onPress={goBackFirstStep}
              text={'Volver'}
              variant={'secondary'}
            />
          </>
        )}
      </View>
    </DefaultLayout>
  );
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
    overflow: 'hidden',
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
    alignItems: 'center',
    justifyContent: 'center',
    gap: 20,
  },
});

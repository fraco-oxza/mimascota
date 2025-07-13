import DefaultLayout from '@/components/ui/DefaultLayout';
import { StyleSheet, Text, View } from 'react-native';
import TextHeader from '@/components/ui/TextHeader';
import React, { useCallback, useState } from 'react';
import GradientBackground from '@/components/ui/GradientBackground';
import { COLORS, LIB, MISC } from '@/constants/styles';
import Ionicons from '@expo/vector-icons/Ionicons';
import InputField from '@/components/ui/InputField';
import TextButton from '@/components/ui/TextButton';
import ToggleButton from '@/components/ui/ToggleButton';
import { useAuthContext } from '@/contexts/AuthContext';
import { usePetContext } from '@/contexts/PetContext';
import { useFocusEffect } from 'expo-router';
import { getUserProfile, updateUserProfile } from '@/lib/api';
import { ChangePasswordSchema, UpdateProfileSchema } from '@/constants/schemas';
import { User } from '@/constants/types';
import useFadingText from '@/hooks/useFadingText';
import FadingText from '@/components/ui/FadingText';

export default function ProfileScreen() {
  const [userDataFormIsShown, setUserDataFormIsShown] = useState(true);
  const [userPrevName, setUserPrevName] = useState<string>('');
  const [userPrevEmail, setUserPrevEmail] = useState<string>('');
  const [userName, setUserName] = useState<string>('');
  const [userEmail, setUserEmail] = useState<string>('');
  const [userNewPassword, setUserNewPassword] = useState<string>('');
  const [userConfirmPassword, setUserConfirmPassword] = useState<string>('');
  const { token, setToken } = useAuthContext();
  const { setSelectedPet } = usePetContext();
  const { message, isVisible, showMessage } = useFadingText(2000);
  const [emailErrorMsg, setEmailErrorMsg] = useState<string>('');
  const [nameErrorMsg, setNameErrorMsg] = useState<string>('');
  const [passwordErrorMsg, setPasswordErrorMsg] = useState<string>('');
  const [confirmPasswordErrorMsg, setConfirmPasswordErrorMsg] =
    useState<string>('');
  const [isInfoLoading, setIsInfoLoading] = useState<boolean>(false);
  const [isChangesLoading, setIsChangesLoading] = useState<boolean>(false);
  const [isLogoutLoading, setIsLogoutLoading] = useState<boolean>(false);

  const cleanErrors = () => {
    setEmailErrorMsg('');
    setNameErrorMsg('');
    setPasswordErrorMsg('');
    setConfirmPasswordErrorMsg('');
  };

  const requestUserProfile = async () => {
    setIsInfoLoading(true);

    const { data, error, statusCode } = await getUserProfile(token);

    if (statusCode === 401 || statusCode === 403) {
      setToken('');
      return;
    }

    if (error || data === null) {
      const errorMsg = error ? error : 'Error';
      showMessage(errorMsg);
      setIsInfoLoading(false);
      return;
    }

    setUserPrevName(data.name);
    setUserPrevEmail(data.email);
    setUserName(data.name);
    setUserEmail(data.email);
    setIsInfoLoading(false);
  };

  useFocusEffect(
    useCallback(() => {
      cleanErrors();

      if (!token) return;

      requestUserProfile();
    }, [token]),
  );

  const updateProfile = async () => {
    cleanErrors();
    setIsChangesLoading(true);

    const validateFields = UpdateProfileSchema.safeParse({
      email: userEmail,
      name: userName,
    });

    if (!validateFields.success) {
      const errors = validateFields.error.flatten().fieldErrors;

      if (errors.email) setEmailErrorMsg(errors.email[0]);
      if (errors.name) setNameErrorMsg(errors.name[0]);

      setIsChangesLoading(false);

      return;
    }

    const body: { name?: string; email?: string } = {};

    if (userPrevName !== userName) body.name = userName;
    if (userPrevEmail !== userEmail) body.email = userEmail;

    const { error } = await updateUserProfile(token, body as User);

    if (error) {
      showMessage(error);
      setIsChangesLoading(false);
      return;
    }

    showMessage('Perfil actualizado correctamente');
    setIsChangesLoading(false);

    requestUserProfile();
  };

  const changePassword = async () => {
    cleanErrors();
    setIsChangesLoading(true);

    const validateFields = ChangePasswordSchema.safeParse({
      newPassword: userNewPassword,
      confirmPassword: userConfirmPassword,
    });

    if (!validateFields.success) {
      const errors = validateFields.error.flatten().fieldErrors;

      if (errors.newPassword) setPasswordErrorMsg(errors.newPassword[0]);
      if (errors.confirmPassword)
        setConfirmPasswordErrorMsg(errors.confirmPassword[0]);

      setIsChangesLoading(false);

      return;
    }

    const body: { password?: string } = { password: userNewPassword };

    const { error } = await updateUserProfile(token, body as User);

    if (error) {
      showMessage(error);
      setIsChangesLoading(false);
      return;
    }

    showMessage('Contraseña cambiada correctamente');
    setIsChangesLoading(false);
  };

  const logOut = () => {
    setIsLogoutLoading(true);
    setSelectedPet(null); // Limpiar la mascota seleccionada localmente
    setToken(''); // Esto también limpiará el almacenamiento persistente a través del handler
    setIsLogoutLoading(false);
  };

  return (
    <DefaultLayout>
      <TextHeader text={'MiPerfil'} />
      <GradientBackground style={styles.profileCardContainer}>
        <View style={styles.profileCard}>
          <Ionicons name={'person'} color={COLORS.fntOverPrimary} size={64} />
          <View>
            <Text style={styles.name}>
              {userPrevName ? userPrevName : 'Nombre usuario'}
            </Text>
            <Text style={styles.nameSubtitle}>Dueño de mascota</Text>
          </View>
        </View>
      </GradientBackground>

      <ToggleButton
        firstOnPress={() => {
          setUserDataFormIsShown(true);
        }}
        secondOnPress={() => {
          setUserDataFormIsShown(false);
        }}
        style={styles.switchButton}
        firstLabel={'Datos personales'}
        secondLabel={'Contraseña'}
      />

      {userDataFormIsShown ? (
        <View style={[LIB.container, LIB.shadow, styles.form]}>
          <InputField
            label={'Nombre completo'}
            placeholder={'Tu nombre completo'}
            value={userName}
            setValue={setUserName}
            errorMsg={nameErrorMsg}
          />
          <InputField
            label={'Correo electrónico'}
            placeholder={'Tu correo electrónico'}
            value={userEmail}
            setValue={setUserEmail}
            errorMsg={emailErrorMsg}
          />

          <FadingText message={message} isVisible={isVisible} />
          <TextButton
            onPress={updateProfile}
            text={isChangesLoading ? 'Guardando cambios...' : 'Guardar cambios'}
            variant={'primary'}
            isLoading={isChangesLoading}
            disabled={isInfoLoading || isChangesLoading}
          />
        </View>
      ) : (
        <View style={[LIB.container, LIB.shadow, styles.form]}>
          <InputField
            label={'Nueva contraseña'}
            placeholder={'Tu nueva contraseña'}
            value={userNewPassword}
            setValue={setUserNewPassword}
            isSecure={true}
            errorMsg={passwordErrorMsg}
          />
          <InputField
            label={'Confirma nueva contraseña'}
            placeholder={'Confirma nueva contraseña'}
            value={userConfirmPassword}
            setValue={setUserConfirmPassword}
            isSecure={true}
            errorMsg={confirmPasswordErrorMsg}
          />

          <FadingText message={message} isVisible={isVisible} />
          <TextButton
            onPress={changePassword}
            text={
              isChangesLoading
                ? 'Cambiando contraseña...'
                : 'Cambiar contraseña'
            }
            variant={'primary'}
            disabled={isInfoLoading || isChangesLoading}
            isLoading={isChangesLoading}
          />
        </View>
      )}

      <TextButton
        onPress={logOut}
        text={isLogoutLoading ? 'Cerrando sesión...' : 'Cerrar sesión'}
        variant={'secondary'}
        style={styles.logoutButton}
        disabled={isLogoutLoading}
        isLoading={isLogoutLoading}
      />
    </DefaultLayout>
  );
}

const styles = StyleSheet.create({
  name: {
    fontSize: MISC.midFontSize,
    color: COLORS.fntOverPrimary,
    fontWeight: 500,
  },
  nameSubtitle: {
    fontSize: MISC.smallFontSize,
    color: COLORS.fntOverPrimary,
  },
  profileCardContainer: {
    padding: 15,
    marginBottom: 40,
  },
  profileCard: {
    flexDirection: 'row',
    gap: 10,
  },
  form: {
    alignItems: 'center',
    gap: 20,
  },
  switchButton: {
    marginBottom: 20,
  },
  logoutButton: {
    marginTop: 75,
  },
  apiResponseText: {
    textAlign: 'center',
    fontSize: MISC.smallFontSize,
  },
});

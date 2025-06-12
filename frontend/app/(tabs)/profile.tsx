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
import { User } from '@/constants/types';
import { useAuthContext } from '@/contexts/AuthContext';
import { useFocusEffect } from 'expo-router';
import { getUserProfile } from '@/lib/api';

export default function ProfileScreen() {
  const [userDataFormIsShown, setUserDataFormIsShown] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const { token } = useAuthContext();

  const requestUserProfile = async () => {
    const response = await getUserProfile(token);
  };

  useFocusEffect(
    useCallback(() => {
      if (!token) return;

      requestUserProfile();

    }, [token]),
  );

  return (
    <DefaultLayout>
      <TextHeader text={'MiPerfil'} />
      <GradientBackground style={styles.profileCardContainer}>
        <View style={styles.profileCard}>
          <Ionicons name={'person'} color={COLORS.fntOverPrimary} size={64} />
          <View>
            <Text style={styles.name}>{user ? user.name : 'Nombre usuario'}</Text>
            <Text style={styles.nameSubtitle}>Dueño de mascota</Text>
          </View>
        </View>
      </GradientBackground>

      <ToggleButton firstOnPress={() => {
        setUserDataFormIsShown(true);
      }} secondOnPress={() => {
        setUserDataFormIsShown(false);
      }} style={styles.switchButton} firstLabel={'Datos personales'} secondLabel={'Contraseña'} />

      {userDataFormIsShown ? <View style={[LIB.container, LIB.shadow, styles.form]}>
        <InputField label={'Nombre completo'} placeholder={'Tu nombre completo'} value={''} setValue={() => {
        }} />
        <InputField label={'Correo electrónico'} placeholder={'Tu correo electrónico'} value={''} setValue={() => {
        }} />
        <TextButton onPress={() => {
        }} text={'Guardar cambios'} variant={'primary'} />
      </View> : <View style={[LIB.container, LIB.shadow, styles.form]}>
        <InputField label={'Contraseña actual'} placeholder={'Tu contraseña actual'} value={''} setValue={() => {
        }} isSecure={true} />
        <InputField label={'Nueva contraseña'} placeholder={'Tu nueva contraseña'} value={''} setValue={() => {
        }} isSecure={true} />
        <InputField label={'Confirma nueva contraseña'} placeholder={'Confirma nueva contraseña'} value={''}
                    setValue={() => {
                    }} isSecure={true} />

        <TextButton onPress={() => {
        }} text={'Cambiar contraseña'} variant={'primary'} />
      </View>}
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
});

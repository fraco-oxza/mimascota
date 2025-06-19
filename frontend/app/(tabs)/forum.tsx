import DefaultLayout from '@/components/ui/DefaultLayout';
import { StyleSheet, Text, View } from 'react-native';
import TextHeader from '@/components/ui/TextHeader';
import React, { useCallback, useState } from 'react';
import { COLORS, LIB, MISC } from '@/constants/styles';
import Ionicons from '@expo/vector-icons/Ionicons';
import GradientText from '@/components/ui/GradientText';
import TextButton from '@/components/ui/TextButton';

export default function forum() {
  const goToCreateNewThread = () => {};

  return (
    <DefaultLayout style={{ backgroundColor: COLORS.basePink }}>
      <View style={styles.container}>
        <View style={styles.texts}>
          <TextHeader text={'Foro de Mascotas'} />
        </View>
        <TextButton
          onPress={goToCreateNewThread}
          text={'Nuevo'}
          variant={'primary'}
        />
      </View>
    </DefaultLayout>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  texts: {
    justifyContent: 'center',
    alignItems: 'flex-start',
  },
});

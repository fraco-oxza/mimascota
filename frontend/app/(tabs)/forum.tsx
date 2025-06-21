import DefaultLayout from '@/components/ui/DefaultLayout';
import { StyleSheet, Text, View } from 'react-native';
import TextHeader from '@/components/ui/TextHeader';
import React, { useCallback, useState } from 'react';
import { COLORS, LIB, MISC } from '@/constants/styles';
import Ionicons from '@expo/vector-icons/Ionicons';
import GradientText from '@/components/ui/GradientText';
import IconTextButton from '@/components/ui/IconTextButton';
import SearchBar from '@/components/ui/SearchBar';

export default function Forum() {
  const [search, setSearch] = useState<string>('');
  const goToCreateNewThread = () => {};

  return (
    <DefaultLayout style={{ backgroundColor: COLORS.basePink }}>
      <View style={styles.header}>
        <View style={styles.headerText}>
          <TextHeader text={'Foro de Mascotas'} />
        </View>
        <View style={styles.headerButton}>
          <IconTextButton
            onPress={goToCreateNewThread}
            text={'Nuevo'}
            variant={'primary'}
            iconName={'add'}
            iconColor={'white'}
          />
        </View>
      </View>
      <View>
        <SearchBar
          placeholder={'Buscar en el foro...'}
          value={search}
          setValue={setSearch}></SearchBar>
      </View>
    </DefaultLayout>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  headerText: {
    justifyContent: 'center',
    alignItems: 'flex-start',
  },
  headerButton: {
    alignItems: 'flex-end',
    justifyContent: 'center',
    marginBottom: 14,
  },
});

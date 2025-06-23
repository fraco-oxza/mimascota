import DefaultLayout from '@/components/ui/DefaultLayout';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import TextHeader from '@/components/ui/TextHeader';
import React, { useCallback, useState } from 'react';
import { COLORS, LIB, MISC } from '@/constants/styles';
import IconTextButton from '@/components/ui/IconTextButton';
import SearchBar from '@/components/ui/SearchBar';
import Filter from '@/components/forum/Filter';
import Thread from '@/components/forum/Thread';
import { router } from 'expo-router';

export default function Forum() {
  const [search, setSearch] = useState<string>('');
  let todosFilter = false;
  let ayudaFilter = false;
  let adopcionFilter = false;
  let saludFilter = false;
  let entrenamientoFilter = false;
  let generalFilter = false;
  let perdidosFilter = false;
  const goToCreateNewThread = () => {
    router.replace('/new-thread');
  };
  const updateFilters = () => {};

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
      <ScrollView horizontal={true} style={styles.filters}>
        <Filter
          text={'Todos'}
          onToggle={selected => {
            todosFilter = selected;
            updateFilters();
          }}></Filter>
        <Filter
          text={'Ayuda'}
          onToggle={selected => {
            ayudaFilter = selected;
            updateFilters();
          }}></Filter>
        <Filter
          text={'Adopción'}
          onToggle={selected => {
            adopcionFilter = selected;
            updateFilters();
          }}></Filter>
        <Filter
          text={'Salud'}
          onToggle={selected => {
            saludFilter = selected;
            updateFilters();
          }}></Filter>
        <Filter
          text={'Entrenamiento'}
          onToggle={selected => {
            entrenamientoFilter = selected;
            updateFilters();
          }}></Filter>
        <Filter
          text={'General'}
          onToggle={selected => {
            generalFilter = selected;
            updateFilters();
          }}></Filter>
        <Filter
          text={'Perdidos'}
          onToggle={selected => {
            perdidosFilter = selected;
            updateFilters();
          }}></Filter>
      </ScrollView>
      <ScrollView showsVerticalScrollIndicator={true}>
        <Thread></Thread>
      </ScrollView>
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
  filters: {
    flexDirection: 'row',
    marginTop: 15,
    paddingVertical: 5,
    height: 'auto',
  },
});

import DefaultLayout from '@/components/ui/DefaultLayout';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import TextHeader from '@/components/ui/TextHeader';
import React, { useCallback, useState } from 'react';
import { COLORS, LIB, MISC } from '@/constants/styles';
import IconTextButton from '@/components/ui/IconTextButton';
import SearchBar from '@/components/ui/SearchBar';
import Thread from '@/components/forum/Thread';
import { router } from 'expo-router';
import Filters from '@/components/forum/Filters';

export default function Forum() {
  const [search, setSearch] = useState<string>('');
  const goToCreateNewThread = () => {
    router.replace('/new-thread');
  };
  const updateFilters = (filters: Record<string, boolean>) => {
    console.log(filters);
  };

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
      <Filters onFiltersChange={updateFilters}></Filters>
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
});

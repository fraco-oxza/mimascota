import DefaultLayout from '@/components/ui/DefaultLayout';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import TextHeader from '@/components/ui/TextHeader';
import React, { useCallback, useEffect, useState } from 'react';
import { COLORS } from '@/constants/styles';
import IconTextButton from '@/components/ui/IconTextButton';
import SearchBar from '@/components/ui/SearchBar';
import Thread from '@/components/forum/Thread';
import { router, useFocusEffect } from 'expo-router';
import Filters from '@/components/forum/Filters';
import { Thread as TypeThread, THREAD_TYPES } from '@/constants/types';
import { getThreads } from '@/lib/api';
import { useAuthContext } from '@/contexts/AuthContext';
import LoadingTextIndicator from '@/components/ui/LoadingTextIndicator';

export default function Forum() {
  const { token, setToken } = useAuthContext();
  const [search, setSearch] = useState<string>('');
  const [allThreads, setAllThreads] = useState<TypeThread[]>([]);
  const [threads, setThreads] = useState<TypeThread[]>([]);
  const [activeFilters, setActiveFilters] = useState<Record<string, boolean>>({
    Everything: true,
  });
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isEmpty, setIsEmpty] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);

  const goToCreateNewThread = () => {
    router.replace('/new-thread');
  };

  useEffect(() => {
    let filtered = [...allThreads];

    // Filtrar por tipo de hilo si no está 'Everything'
    if (!activeFilters['Everything']) {
      filtered = filtered.filter(
        thread =>
          activeFilters[
            THREAD_TYPES[
              thread.threadType as unknown as keyof typeof THREAD_TYPES
              ]
            ],
      );
    }

    // Aplicar filtro de búsqueda
    if (search.trim() !== '') {
      filtered = filtered.filter(
        thread =>
          thread.title.toLowerCase().includes(search.toLowerCase()) ||
          thread.description.toLowerCase().includes(search.toLowerCase()),
      );
    }

    setThreads(filtered);
    setIsLoading(false);
    if (threads.length === 0) {
      setIsEmpty(true);
    } else {
      setIsEmpty(false);
    }
  }, [allThreads, activeFilters, search, threads.length]);

  const updateFilters = useCallback((filters: Record<string, boolean>) => {
    setActiveFilters(filters);
  }, []);

  useFocusEffect(
    useCallback(() => {
      setIsLoading(true);
      fetchThreads();
      setSearch('');
    }, []),
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    setIsLoading(true);
    fetchThreads();
    setRefreshing(false);
  }, [allThreads]);

  const fetchThreads = async () => {
    const { data, error, statusCode } = await getThreads(token);

    if (statusCode === 401 || statusCode === 403) {
      setToken('');
      return;
    }

    if (error || data === null) {
      const errorMsg = error ? error : 'Error';
      console.error(errorMsg);

      return;
    }

    setAllThreads(
      data.sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      ),
    );
  };

  // Función para mostrar tiempo relativo
  function timeFormat(dateString: string) {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();

    const seconds = Math.floor(diffMs / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (seconds < 60) {
      return `Hace ${seconds} segundo${seconds !== 1 ? 's' : ''}`;
    } else if (minutes < 60) {
      return `Hace ${minutes} minuto${minutes !== 1 ? 's' : ''}`;
    } else if (hours < 24) {
      return `Hace ${hours} hora${hours !== 1 ? 's' : ''}`;
    } else {
      return `Hace ${days} día${days !== 1 ? 's' : ''}`;
    }
  }

  return (
    <DefaultLayout
      style={{ backgroundColor: COLORS.background, position: 'relative' }}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }>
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
          setValue={setSearch}
        />
      </View>
      <Filters onFiltersChange={updateFilters} />
      <ScrollView showsVerticalScrollIndicator={true} style={{ marginTop: 16 }}>
        {isLoading && (
          <LoadingTextIndicator
            text={'Cargando hilos...'}
          />
        )}
        {!isLoading && isEmpty && (
          <View>
            <Text style={styles.sadEmoji}>😟</Text>
            <Text style={styles.noThreadsText}>
              Ups! No se encontraron hilos
            </Text>
          </View>
        )}
        {!isLoading &&
          threads.map(thread => (
            <Thread
              key={thread.id}
              title={thread.title}
              description={thread.description}
              tag={
                THREAD_TYPES[
                  thread.threadType as unknown as keyof typeof THREAD_TYPES
                  ] || thread.threadType
              }
              createdAt={timeFormat(thread.createdAt.toString())}
              author={thread.ownerName}
              likes={thread.likeCount}
              replies={thread.threadCountResponses}
              onPress={() => {
                (router as any).navigate({
                  pathname: '/thread-detail',
                  params: {
                    threadId: thread.id,
                  },
                });
              }}
              threadId={thread.id}
            />
          ))}
      </ScrollView>
    </DefaultLayout>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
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
  sadEmoji: {
    marginTop: 20,
    fontSize: 48,
    textAlign: 'center',
  },
  noThreadsText: {
    marginTop: 10,
    fontSize: 24,
    fontWeight: '400',
    color: COLORS.primaryDk,
    textAlign: 'center',
  }
});

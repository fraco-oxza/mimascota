import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import Filter from './Filter';
import { THREAD_TYPES } from '@/constants/types';

interface Props {
  onFiltersChange: (filters: Record<string, boolean>) => void;
}

const FILTERS = [
  { key: 'Everything', label: 'Todos' },
  { key: THREAD_TYPES.Help, label: '❓ Ayuda' },
  { key: THREAD_TYPES.Adoption, label: '🏠 Adopción' },
  { key: THREAD_TYPES.Health, label: '📇 Salud' },
  { key: THREAD_TYPES.Training, label: '🎓 Entrenamiento' },
  { key: THREAD_TYPES.General, label: '💬 General' },
  { key: THREAD_TYPES.Lost, label: '🔍 Perdidos' },
];

export default function Filters({ onFiltersChange }: Props) {
  const [selectedFilters, setSelectedFilters] = useState<
    Record<string, boolean>
  >(() => {
    const initial: Record<string, boolean> = {};
    FILTERS.forEach(filter => {
      initial[filter.key] = filter.key === 'Everything';
    });
    return initial;
  });

  useEffect(() => {
    onFiltersChange(selectedFilters);
  }, [selectedFilters]);

  const toggleFilter = (key: string, selected: boolean) => {
    if (key === 'Everything' && selected) {
      const reset: Record<string, boolean> = {};
      FILTERS.forEach(f => {
        reset[f.key] = f.key === 'Everything';
      });
      setSelectedFilters(reset);
    } else {
      setSelectedFilters(prev => ({
        ...prev,
        [key]: selected,
        Everything: false,
      }));
    }
  };

  return (
    <ScrollView horizontal={true} style={styles.container}>
      {FILTERS.map(({ key, label }) => (
        <Filter
          key={key}
          text={label}
          selected={selectedFilters[key]}
          onToggle={selected => toggleFilter(key, selected)}
        />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    marginTop: 15,
    paddingVertical: 5,
    height: 'auto',
  },
});

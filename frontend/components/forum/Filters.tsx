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
  }, [selectedFilters, onFiltersChange]);

  const toggleFilter = (key: string, selected: boolean) => {
    let newFilters: Record<string, boolean> = { ...selectedFilters };

    if (key === 'Everything' && selected) {
      FILTERS.forEach(f => {
        newFilters[f.key] = f.key === 'Everything';
      });
    } else {
      newFilters[key] = selected;
      newFilters['Everything'] = false;

      const noneSelected = FILTERS.every(
        f => f.key === 'Everything' || !newFilters[f.key],
      );
      if (noneSelected) {
        newFilters['Everything'] = true;
      }
    }

    setSelectedFilters(newFilters);
  };

  return (
    <ScrollView
      horizontal={true}
      showsHorizontalScrollIndicator={false}
      style={styles.container}>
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

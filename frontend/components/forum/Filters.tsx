import React, { useState, useEffect } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import Filter from './Filter';
import { COLORS, MISC } from '@/constants/styles';

interface Props {
  onFiltersChange: (filters: Record<string, boolean>) => void;
}

const FILTER_NAMES = [
  'Todos',
  'Ayuda',
  'Adopción',
  'Salud',
  'Entrenamiento',
  'General',
  'Perdidos',
];

export default function Filters({ onFiltersChange }: Props) {
  const [selectedFilters, setSelectedFilters] = useState<
    Record<string, boolean>
  >(() => {
    const initial: Record<string, boolean> = {};
    FILTER_NAMES.forEach(name => {
      initial[name] = name === 'Todos';
    });
    return initial;
  });

  useEffect(() => {
    onFiltersChange(selectedFilters);
  }, [selectedFilters]);

  const toggleFilter = (name: string, selected: boolean) => {
    setSelectedFilters(prev => ({
      ...prev,
      [name]: selected,
    }));

    if (name === 'Todos' && selected) {
      const reset = Object.fromEntries(
        FILTER_NAMES.map(n => [n, n === 'Todos']),
      );
      setSelectedFilters(reset);
    } else if (name !== 'Todos' && selected) {
      setSelectedFilters(prev => ({
        ...prev,
        Todos: false,
      }));
    }
  };

  return (
    <ScrollView horizontal={true} style={styles.container}>
      {FILTER_NAMES.map(name => (
        <Filter
          key={name}
          text={name}
          selected={selectedFilters[name]}
          onToggle={selected => toggleFilter(name, selected)}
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

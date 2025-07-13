import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View, TouchableOpacity  } from 'react-native';
import { FontAwesome5 } from '@expo/vector-icons';
import { COLORS, LIB, MISC } from '@/constants/styles';
import { getRegisters } from '@/lib/api';
import { useAuthContext } from '@/contexts/AuthContext';
import { usePetContext } from '@/contexts/PetContext';
import { PetRegister } from '@/constants/types';
import Ionicons from '@expo/vector-icons/Ionicons';


export default function RecentActivity() {
  const { token } = useAuthContext();
  const { selectedPet } = usePetContext();
  const [activities, setActivities] = useState<PetRegister[]>([]);
  const [filterType, setFilterType] = useState<'all' | string>('all');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const FILTERS = [
    { label: 'Todo', value: 'all' },
    { label: 'Evento', value: 'evento' },
    { label: 'Alimentación', value: 'food' },
    { label: 'Paseo', value: 'paseo' },
    { label: 'Salud', value: 'salud' },
    { label: 'Baño', value: 'baño' },
    { label: 'WC', value: 'necesidades' },
  ];

  const fetchActivities = async () => {
    if (!selectedPet?.id) return;
    const { data, error } = await getRegisters(
      token,
      selectedPet.id.toString(),
    );
    if (!error && data) {
      const sorted = [...data].sort(
        (a, b) =>
          new Date(b.visitDate).getTime() - new Date(a.visitDate).getTime(),
      );
      setActivities(sorted);
    } else {
      setActivities([]);
    }
  };

  const getFilteredActivities = () => {
    let filtered = [...activities];

    if (filterType !== 'all') {
      filtered = filtered.filter(
        act => act.tipo.toLowerCase() === filterType.toLowerCase(),
      );
    }

    filtered.sort((a, b) => {
      const dateA = new Date(a.visitDate).getTime();
      const dateB = new Date(b.visitDate).getTime();
      return sortOrder === 'asc' ? dateA - dateB : dateB - dateA;
    });

    return filtered;
  };

  useEffect(() => {
    fetchActivities();
    const interval = setInterval(() => {
      fetchActivities();
    }, 2000);

    return () => clearInterval(interval);
  }, [fetchActivities, selectedPet]);

  const getIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case 'evento':
        return (
          <Ionicons
            name="time-outline"
            size={MISC.midIconSize}
            color={COLORS.mediumPurple}
          />
        );
      case 'food':
        return (
          <FontAwesome5
            name="utensils"
            size={MISC.midIconSize}
            color="#B89017"
          />
        );
      case 'agua':
        return (
          <FontAwesome5 name="tint" size={MISC.midIconSize} color={COLORS.darkBlue} />
        );
      case 'paseo':
        return (
          <FontAwesome5 name="tree" size={MISC.midIconSize} color={COLORS.darkGreen} />
        );
      case 'salud':
        return (
          <FontAwesome5
            name="heartbeat"
            size={MISC.midIconSize}
            color={COLORS.darkRed}
          />
        );
      case 'baño':
        return (
          <FontAwesome5 name="shower" size={MISC.midIconSize} color="#3A82B1" />
        );
      case 'necesidades':
        return (
          <FontAwesome5
            name="poop"
            size={MISC.midIconSize}
            color={COLORS.darkBrown}
          />
        );
      default:
        return (
          <FontAwesome5
            name="dot-circle"
            size={MISC.midIconSize}
            color={COLORS.gray}
          />
        );
    }
  };

  const formatDate = (dateStr: string | number | Date) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleDateString('es-CL', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Actividad reciente</Text>
      <View style={styles.filterRow}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterScroll}>
          {FILTERS.map(({ label, value }) => (
            <Text
              key={value}
              onPress={() => setFilterType(value)}
              style={[
                styles.filterButton,
                filterType === value && styles.filterButtonActive,
              ]}>
              {label.toUpperCase()}
            </Text>
          ))}
        </ScrollView>
        <TouchableOpacity
          onPress={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
          style={styles.sortButton}
        >
          <Ionicons
            name={sortOrder === 'asc' ? 'arrow-up' : 'arrow-down'}
            size={16}
            color={COLORS.gray}
            style={{ marginRight: 4 }}
          />
          <Text style={styles.sortText}>Fecha</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={{ gap: 12 }}>
        {activities.length > 0 ? (
          getFilteredActivities().map(activity => {
            return (
              <View key={activity.id} style={[styles.card, LIB.shadow]}>
                <View style={styles.left}>
                  {getIcon(activity.tipo)}
                  <View style={styles.textContainer}>
                    <Text style={styles.label}>{activity.nombre}</Text>
                    <Text style={styles.time}>
                      {activity.detalles || 'Sin detalles'}
                    </Text>
                  </View>
                </View>
                <Text style={styles.value}>
                  {formatDate((activity.visitDate as string) ?? '')}
                </Text>
              </View>
            );
          })
        ) : (
          <Text style={styles.placeholder}>No hay actividad registrada.</Text>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 12,
    marginHorizontal: 8,
  },
  scroll: {
    flexGrow: 1,
  },
  title: {
    color: COLORS.placeHolderText,
    fontSize: MISC.smallFontSize,
    fontWeight: '600',
  },
  card: {
    backgroundColor: COLORS.baseLt,
    borderRadius: MISC.borderRadius,
    paddingVertical: 12,
    paddingHorizontal: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  textContainer: {
    flexDirection: 'column',
  },
  label: {
    fontWeight: '600',
    fontSize: MISC.smallFontSize,
  },
  time: {
    color: COLORS.gray,
    fontSize: 12,
  },
  value: {
    fontWeight: 'bold',
    fontSize: MISC.smallFontSize,
    color: COLORS.gray,
  },
  placeholder: {
    color: COLORS.placeHolderText,
    fontStyle: 'italic',
    fontSize: 13,
    textAlign: 'center',
    marginTop: 10,
  },
  filterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },

  filterScroll: {
    gap: 10,
  },

  filterButton: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    backgroundColor: COLORS.baseLt,
    color: COLORS.labelText,
    borderRadius: 12,
    fontSize: MISC.minimumFontSize,
  },

  filterButtonActive: {
    backgroundColor: COLORS.primary,
    color: 'white',
  },

  sortText: {
    fontSize: MISC.minimumFontSize,
    fontWeight: 'bold',
    color: COLORS.gray,
  },
  sortButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 6,
  },
});

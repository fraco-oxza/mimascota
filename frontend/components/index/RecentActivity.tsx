import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Entypo, FontAwesome5 } from '@expo/vector-icons';
import { COLORS, LIB, MISC } from '@/constants/styles';
import { getRegister } from '@/lib/api';
import { useAuthContext } from '@/contexts/AuthContext';
import { usePetContext } from '@/contexts/PetContext';
import { PetRegisterResponse } from '@/constants/types';

export default function RecentActivity() {
  const { token } = useAuthContext();
  const { selectedPet } = usePetContext();
  const [activities, setActivities] = useState<PetRegisterResponse['data']>([]);

  const fetchActivities = async () => {
    if (!selectedPet?.id) return;
    const { data, error } = await getRegister(token, selectedPet.id);
    if (!error && data) {
      setActivities(data);
    }
  };

  useEffect(() => {
    fetchActivities();
  }, [selectedPet]);

  const getIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case 'comida':
        return (
          <FontAwesome5
            name="utensils"
            size={MISC.midIconSize}
            color="#B89017"
          />
        );
      case 'agua':
        return (
          <FontAwesome5 name="tint" size={MISC.midIconSize} color="#1D5B82" />
        );
      case 'paseo':
        return <Entypo name="tree" size={MISC.midIconSize} color="#207325" />;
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

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Actividad reciente</Text>
      <ScrollView style={styles.scroll} contentContainerStyle={{ gap: 12 }}>
        {activities.length > 0 ? (
          activities.map(activity => (
            <View key={activity.id} style={[styles.card, LIB.shadow]}>
              <View style={styles.left}>
                {getIcon(activity.type)}
                <View style={styles.textContainer}>
                  <Text style={styles.label}>{activity.name}</Text>
                  <Text style={styles.time}>
                    {activity.description || 'Sin descripción'}
                  </Text>
                </View>
              </View>
              <Text style={styles.value}>
                {activity.createdAt?.slice(0, 10) || ''}
              </Text>
            </View>
          ))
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
    maxHeight: 300,
  },
  scroll: {
    flexGrow: 0,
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
});

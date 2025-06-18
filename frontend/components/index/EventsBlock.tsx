import React, { useEffect, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { COLORS, LIB, MISC } from '@/constants/styles';
import { router } from 'expo-router';
import { useAuthContext } from '@/contexts/AuthContext';
import { usePetContext } from '@/contexts/PetContext';
import { getRegister } from '@/lib/api';
import { PetRegisterResponse } from '@/constants/types';

export default function EventsBlock() {
  const { token } = useAuthContext();
  const { selectedPet } = usePetContext();
  const [events, setEvents] = useState<PetRegisterResponse['data']>([]);

  const fetchEvents = async () => {
    if (!selectedPet?.id) return;

    const { data, error } = await getRegister(token, selectedPet.id);
    if (!error && data) {
      const filteredEvents = data.filter(r => r.type === 'evento');
      setEvents(filteredEvents);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, [selectedPet]);

  const goToEventRegister = () => {
    router.push('/event-register');
  };

  const goToAllEvents = () => {
    router.push('/events');
  };

  return (
    <View style={[styles.card, LIB.shadow]}>
      <View style={styles.header}>
        <Text style={styles.title}>Próximos eventos</Text>
        <TouchableOpacity style={styles.plusButton} onPress={goToEventRegister}>
          <Ionicons
            name="add"
            size={MISC.smallIconSize}
            color={COLORS.eventText}
          />
        </TouchableOpacity>
      </View>

      <ScrollView style={{ maxHeight: 200 }}>
        {events.length > 0 ? (
          events.map(event => (
            <View key={event.id} style={styles.eventItem}>
              <Ionicons
                name="time-outline"
                size={MISC.smallIconSize}
                color={COLORS.primary}
                style={{ marginRight: 8 }}
              />
              <View style={styles.eventTextContainer}>
                <Text style={styles.eventTitle}>{event.name}</Text>
                <Text style={styles.eventDate}>
                  {event.description || 'Sin descripción'}
                </Text>
              </View>
            </View>
          ))
        ) : (
          <Text style={styles.placeholder}>No hay eventos registrados.</Text>
        )}
      </ScrollView>

      <TouchableOpacity onPress={goToAllEvents}>
        <Text style={styles.linkText}>Ver todos</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#F2D9F1',
    padding: 16,
    borderRadius: MISC.borderRadius,
    gap: 10,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    color: COLORS.eventText,
    fontWeight: 'bold',
    fontSize: MISC.midFontSize,
  },
  plusButton: {
    backgroundColor: COLORS.background,
    borderRadius: MISC.borderInnerRadius,
    padding: 6,
  },
  eventItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.base,
    padding: 8,
    borderRadius: 8,
    marginBottom: 8,
  },
  eventTextContainer: {
    flex: 1,
  },
  eventTitle: {
    fontWeight: '600',
    fontSize: MISC.smallFontSize,
  },
  eventDate: {
    fontSize: 12,
    color: COLORS.gray,
  },
  placeholder: {
    fontSize: 13,
    color: COLORS.placeHolderText,
    marginTop: 10,
    fontStyle: 'italic',
  },
  linkText: {
    color: COLORS.eventText,
    fontSize: MISC.smallFontSize,
    textAlign: 'center',
    textDecorationLine: 'underline',
  },
});

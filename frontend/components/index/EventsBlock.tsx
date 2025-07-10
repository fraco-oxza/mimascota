import React, { useEffect, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Modal,
  TextInput,
  Alert,
} from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { COLORS, LIB, MISC } from '@/constants/styles';
import { useAuthContext } from '@/contexts/AuthContext';
import { usePetContext } from '@/contexts/PetContext';
import { getRegisters, addRegister} from '@/lib/api';
import { PetRegisterResponse } from '@/constants/types';

export default function EventsBlock() {
  const { token } = useAuthContext();
  const { selectedPet } = usePetContext();
  const [events, setEvents] = useState<PetRegisterResponse['data']>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [description, setDescription] = useState('');
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showAll, setShowAll] = useState(false); // NUEVO
  const [title, setTitle] = useState('');

  const fetchEvents = async () => {
    if (!selectedPet?.id) return;
    const { data, error } = await getRegisters(token, selectedPet.id);
    if (!error && data) {
      const filteredEvents = data
        .filter(r => r.tipo === 'evento')
      setEvents(filteredEvents);
    }
    else{
      Alert.alert(`Data doesn't exist`,JSON.stringify(error));
    }
  };

  useEffect(() => {
    fetchEvents();
  }, [selectedPet]);

  const openModal = () => {
    setModalVisible(true);
    setDescription('');
    setSelectedDate(new Date());
  };

  const closeModal = () => {
    setModalVisible(false);
    setDescription('');
    setSelectedDate(new Date());
  };

  const handleDateChange = (event: any, date?: Date) => {
    setShowDatePicker(false);
    if (date) setSelectedDate(date);
  };

  const handleAddEvent = async () => {
    if (!description.trim()) {
      Alert.alert('Error', 'Por favor ingresa una descripción');
      return;
    }

    if (!selectedPet?.id) {
      Alert.alert('Error', 'No hay mascota seleccionada');
      return;
    }

    setLoading(true);
    try {
      const { error } = await addRegister(
        token,
        Number(selectedPet.id),
        title.trim(),
        'evento',
        selectedDate.toISOString(),
        description.trim()
      );
      if (error) {
        Alert.alert('Error', 'No se pudo agregar el evento');
      } else {
        Alert.alert('Éxito', 'Evento agregado con éxito', [
          { text: 'OK', onPress: () => { closeModal(); fetchEvents(); } },
        ]);
      }
    } catch (err) {
      console.error('Error al agregar evento:', err);
      Alert.alert('Error', 'Ocurrió un error inesperado');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  };

  // @ts-ignore
  return (
    <>
      <View style={[styles.card, LIB.shadow]}>
        <View style={styles.header}>
          <Text style={styles.title}>Próximos eventos</Text>
          <TouchableOpacity style={styles.plusButton} onPress={openModal}>
            <Ionicons name="add" size={MISC.smallIconSize} color={COLORS.eventText} />
          </TouchableOpacity>
        </View>

        <ScrollView style={showAll ? styles.scrollExpanded : styles.scrollCompact}>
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
                  <Text style={styles.eventTitle}>{event.nombre}</Text>
                  <Text style={styles.eventDate}>
                    {new Date(event.visitDate).toLocaleDateString('es-ES', {
                      day: '2-digit',
                      month: '2-digit',
                      year: 'numeric',
                    })}
                  </Text>
                  <Text style={styles.eventDescription}>
                    {event.detalles || 'Sin descripción'}
                  </Text>
                </View>
              </View>
            ))
          ) : (
            <Text style={styles.placeholder}>No hay eventos registrados.</Text>
          )}
        </ScrollView>

        <TouchableOpacity onPress={() => setShowAll(!showAll)}>
          <Text style={styles.linkText}>{showAll ? 'Ver menos' : 'Ver todos'}</Text>
        </TouchableOpacity>
      </View>


      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={closeModal}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Registrar Evento</Text>
              <TouchableOpacity onPress={closeModal}>
                <Ionicons name="close" size={24} color={COLORS.gray} />
              </TouchableOpacity>
            </View>

            <View style={styles.modalBody}>
              <Text style={styles.inputLabel}>Título</Text>
              <TextInput
                style={styles.textInput}
                placeholder="Ej: Visita veterinario"
                value={title}
                onChangeText={setTitle}
              />
              <Text style={styles.inputLabel}>Descripción</Text>
              <TextInput
                style={styles.textInput}
                placeholder="Ej: Vacuna antirrabica"
                value={description}
                onChangeText={setDescription}
                multiline
              />

              <Text style={styles.inputLabel}>Fecha</Text>
              <TouchableOpacity
                style={styles.dateButton}
                onPress={() => setShowDatePicker(true)}
              >
                <Text style={styles.dateButtonText}>{formatDate(selectedDate)}</Text>
                <Ionicons name="calendar-outline" size={20} color={COLORS.gray} />
              </TouchableOpacity>

              {showDatePicker && (
                <DateTimePicker
                  value={selectedDate}
                  mode="date"
                  display="default"
                  onChange={handleDateChange}
                  minimumDate={new Date()}
                />
              )}
            </View>

            <View style={styles.modalFooter}>
              <TouchableOpacity style={styles.cancelButton} onPress={closeModal}>
                <Text style={styles.cancelButtonText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.addButton, loading && styles.addButtonDisabled]}
                onPress={handleAddEvent}
                disabled={loading}
              >
                <Text style={styles.addButtonText}>
                  {loading ? 'Guardando...' : 'Agregar'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </>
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
  scrollCompact: {
    maxHeight: 200,
  },
  scrollExpanded: {
    maxHeight: '80%',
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
  eventDescription: {
    fontSize: 12,
    color: COLORS.gray,
    marginTop: 4,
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
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: COLORS.background,
    borderRadius: MISC.borderRadius,
    width: '90%',
    maxWidth: 400,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.baseDk,
  },
  modalTitle: {
    fontSize: MISC.largeFontSize,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  modalBody: {
    padding: 20,
  },
  inputLabel: {
    fontSize: MISC.smallFontSize,
    fontWeight: '600',
    marginBottom: 8,
    color: COLORS.primary,
  },
  textInput: {
    borderWidth: 1,
    borderColor: COLORS.baseDk,
    borderRadius: MISC.borderInnerRadius,
    padding: 12,
    fontSize: MISC.smallFontSize,
    marginBottom: 16,
    minHeight: 60,
    textAlignVertical: 'top',
  },
  dateButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.baseDk,
    borderRadius: MISC.borderInnerRadius,
    padding: 12,
    marginBottom: 16,
  },
  dateButtonText: {
    fontSize: MISC.smallFontSize ?? 12,
    color: COLORS.gray,
  },
  modalFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: COLORS.baseDk,
    gap: 12,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: COLORS.base,
    padding: 14,
    borderRadius: MISC.borderInnerRadius,
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: MISC.smallFontSize,
    fontWeight: '600',
    color: COLORS.gray,
  },
  addButton: {
    flex: 1,
    backgroundColor: COLORS.primaryDk,
    padding: 14,
    borderRadius: MISC.borderInnerRadius,
    alignItems: 'center',
  },
  addButtonDisabled: {
    backgroundColor: COLORS.placeHolderText,
  },
  addButtonText: {
    fontSize: MISC.smallFontSize,
    fontWeight: '600',
    color: COLORS.secondary,
  },
});

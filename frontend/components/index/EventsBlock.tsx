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
import { getRegisters, addRegister } from '@/lib/api';
import { PetRegisterResponse } from '@/constants/types';
import { FontAwesome5 } from '@expo/vector-icons';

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
    setEvents([]);

    const { data, error } = await getRegisters(token, selectedPet.id);
    if (!error && data) {
      const filteredEvents = data
        .filter(r => ['evento', 'baño', 'paseo', 'salud'].includes(r.tipo))
        .filter(event => {
          const today = new Date();
          today.setHours(0, 0, 0, 0);
          const eventDate = new Date(event.visitDate);
          eventDate.setHours(0, 0, 0, 0);
          return eventDate.getTime() >= today.getTime();
        })
        .sort((a, b) => {
          return (
            new Date(a.visitDate).getTime() - new Date(b.visitDate).getTime()
          );
        });
      setEvents(filteredEvents);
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
    setTitle('');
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
        description.trim(),
      );
      if (error) {
        Alert.alert('Error', 'No se pudo agregar el evento');
      } else {
        Alert.alert('Éxito', 'Evento agregado con éxito', [
          {
            text: 'OK',
            onPress: () => {
              closeModal();
              fetchEvents();
            },
          },
        ]);
      }
    } catch (err) {
      console.error('Error al agregar evento:', err);
      Alert.alert('Error', 'Ocurrió un error inesperado');
    } finally {
      setLoading(false);
    }
  };
  const getIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case 'baño':
        return (
          <FontAwesome5
            name="shower"
            size={MISC.largeIconSize}
            color={COLORS.lightBlue}
          />
        );
      case 'paseo':
        return (
          <FontAwesome5
            name="tree"
            size={MISC.largeIconSize}
            color={COLORS.darkGreen}
          />
        );
      case 'salud':
        return (
          <FontAwesome5
            name="heartbeat"
            size={MISC.largeIconSize}
            color={COLORS.darkRed}
          />
        );
      default:
        return (
          <Ionicons
            name="time-outline"
            size={MISC.largeIconSize}
            color={COLORS.mediumPurple}
          />
        );
    }
  };

  const formatDate = (date: Date) => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const inputDate = new Date(date);
    const inputDateOnly = new Date(
      inputDate.getFullYear(),
      inputDate.getMonth(),
      inputDate.getDate(),
    );

    if (inputDateOnly.getTime() === today.getTime()) {
      return 'Hoy';
    } else if (inputDateOnly.getTime() === tomorrow.getTime()) {
      return 'Mañana';
    } else {
      return inputDate.toLocaleDateString('es-ES', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      });
    }
  };

  const displayedEvents = showAll ? events : events?.slice(0, 2);

  return (
    <>
      <View style={[styles.card, LIB.shadow]}>
        <View style={styles.header}>
          <Text style={styles.title}>Próximos eventos</Text>
          <TouchableOpacity style={styles.plusButton} onPress={openModal}>
            <Ionicons
              name="add"
              size={MISC.smallIconSize}
              color={COLORS.mediumPurple}
            />
          </TouchableOpacity>
        </View>

        <ScrollView
          style={showAll ? styles.scrollExpanded : styles.scrollCompact}>
          {displayedEvents &&  displayedEvents.length > 0 ? (
            displayedEvents.map(event => (
              <View key={event.id}>
                <TouchableOpacity
                  key={event.id}
                  style={styles.eventItem}
                  onPress={() =>
                    Alert.alert(
                      event.nombre,
                      event.detalles || 'Sin descripción',
                    )
                  }>
                  <View style={styles.iconLeft}>{getIcon(event.tipo)}</View>
                  <View style={styles.eventTextContainer}>
                    <Text style={styles.eventTitle}>{event.nombre}</Text>
                    <Text style={styles.eventDate}>
                      {formatDate(new Date(event.visitDate))}
                    </Text>
                  </View>
                </TouchableOpacity>
              </View>
            ))
          ) : (
            <Text style={styles.placeholder}>No hay eventos registrados.</Text>
          )}
        </ScrollView>

        <TouchableOpacity onPress={() => setShowAll(!showAll)}>
          <Text style={styles.linkText}>
            {showAll ? 'Ver menos' : 'Ver todos'}
          </Text>
        </TouchableOpacity>
      </View>

      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={closeModal}>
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
                placeholder="Ej: Entrenamiento de obediencia"
                value={title}
                onChangeText={setTitle}
              />
              <Text style={styles.inputLabel}>Descripción</Text>
              <TextInput
                style={styles.textInput}
                placeholder="Ej: Sesión de refuerzo con entrenador"
                value={description}
                onChangeText={setDescription}
                multiline
              />
              <Text style={styles.inputLabel}>Fecha</Text>
              <TouchableOpacity
                style={styles.dateButton}
                onPress={() => setShowDatePicker(true)}>
                <Text style={styles.dateButtonText}>
                  {formatDate(selectedDate)}
                </Text>
                <Ionicons
                  name="calendar-outline"
                  size={20}
                  color={COLORS.gray}
                />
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
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={closeModal}>
                <Text style={styles.cancelButtonText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.addButton, loading && styles.addButtonDisabled]}
                onPress={handleAddEvent}
                disabled={loading}>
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
    backgroundColor: COLORS.lighterPink,
    padding: 16,
    borderRadius: MISC.borderRadius,
    marginHorizontal: 8,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    color: COLORS.mediumPurple,
    fontWeight: 'bold',
    fontSize: MISC.midFontSize,
  },
  plusButton: {
    backgroundColor: COLORS.background,
    borderRadius: MISC.borderInnerRadius,
    padding: 3,
  },
  scrollCompact: {
    maxHeight: 200,
  },
  scrollExpanded: {},
  eventItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 2,
    paddingHorizontal: 0,
    marginBottom: 8,
  },
  eventTextContainer: {
    flex: 1,
    backgroundColor: '#fff',
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderRadius: 20,
  },
  eventTitle: {
    fontSize: MISC.smallFontSize,
  },
  eventDate: {
    fontSize: MISC.minimumFontSize,
    color: COLORS.gray,
  },
  placeholder: {
    fontSize: 13,
    color: COLORS.placeHolderText,
    marginTop: 10,
    fontStyle: 'italic',
  },
  linkText: {
    color: COLORS.mediumPurple,
    fontSize: MISC.minimumFontSize,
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
    padding: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.baseDk,
  },
  modalTitle: {
    fontSize: MISC.largeFontSize,
    fontWeight: 'bold',
    color: COLORS.mediumPurple,
  },
  modalBody: {
    padding: 10,
  },
  inputLabel: {
    fontSize: MISC.smallFontSize,
    fontWeight: '600',
    color: COLORS.mediumPurple,
  },
  textInput: {
    borderWidth: 1,
    borderColor: COLORS.baseDk,
    borderRadius: MISC.borderInnerRadius,
    padding: 12,
    fontSize: MISC.smallFontSize,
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
    backgroundColor: COLORS.gray,
    padding: 14,
    borderRadius: MISC.borderInnerRadius,
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: MISC.smallFontSize,
    color: COLORS.background,
  },
  addButton: {
    flex: 1,
    backgroundColor: COLORS.mediumPurple,
    padding: 14,
    borderRadius: MISC.borderInnerRadius,
    alignItems: 'center',
  },
  addButtonDisabled: {
    backgroundColor: COLORS.placeHolderText,
  },
  addButtonText: {
    fontSize: MISC.smallFontSize,
    fontWeight: 'bold',
    color: COLORS.secondary,
  },
  iconLeft: {
    width: 34,
    height: 34,
    borderRadius: 22,
    backgroundColor: '#fff',
    marginRight: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  eventInfoContainer: {
    flex: 1,
  },
});

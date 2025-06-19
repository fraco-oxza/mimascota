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
import React, { useEffect, useState } from 'react';
import Ionicons from '@expo/vector-icons/Ionicons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { COLORS, LIB, MISC } from '@/constants/styles';
import { usePetContext } from '@/contexts/PetContext';
import { useAuthContext } from '@/contexts/AuthContext';
import { getRegister, addRegister } from '@/lib/api';
import { PetRegisterResponse } from '@/constants/types';

export default function FeedBlock() {
  const { selectedPet } = usePetContext();
  const { token } = useAuthContext();
  const [registers, setRegisters] = useState<PetRegisterResponse['data']>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [description, setDescription] = useState('');
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [loading, setLoading] = useState(false);

  const fetchRegisters = async () => {
    if (!selectedPet?.id) return;

    try {
      const response = await getRegister(token, selectedPet.id.toString());

      if (!response.error && response.data) {
        setRegisters(response.data);
      } else {
        console.error('Error fetching registers:', response.error);
      }
    } catch (error) {
      console.error('Error fetching registers:', error);
    }
  };

  useEffect(() => {
    fetchRegisters();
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

  const handleDateChange = (event: any, selectedDate?: Date) => {
    setShowDatePicker(false);
    if (selectedDate) {
      setSelectedDate(selectedDate);
    }
  };

  const handleAddRegister = async () => {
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
      const response = await addRegister(
        token,
        Number(selectedPet.id),
        'Alimentación',
        'food',
        selectedDate.toISOString(),
        description.trim(),
      );

      if (response.error) {
        Alert.alert(
          'Error',
          response.error || 'No se pudo agregar el registro',
        );
      } else {
        Alert.alert('Éxito', 'Registro agregado con éxito', [
          {
            text: 'OK',
            onPress: () => {
              closeModal();
              fetchRegisters();
            },
          },
        ]);
      }
    } catch (error) {
      console.error('Error adding register:', error);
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

  return (
    <>
      <View style={[styles.card, LIB.shadow]}>
        <View style={styles.header}>
          <Text style={styles.title}>Alimentación</Text>
          <TouchableOpacity style={styles.plusButton} onPress={openModal}>
            <Ionicons name="add" size={MISC.smallIconSize} color="#af8a4b" />
          </TouchableOpacity>
        </View>

        <ScrollView style={{ maxHeight: 200 }}>
          {registers && registers.length > 0 ? (
            registers.map((reg, index) => (
              <View key={reg.id || index} style={styles.item}>
                <View>
                  <Text style={styles.label}>{reg.name}</Text>
                  <Text style={styles.time}>{reg.description}</Text>
                </View>
                <Text style={styles.amount}>
                  {reg.createdAt?.slice(0, 10) ?? 'Sin fecha'}
                </Text>
              </View>
            ))
          ) : (
            <Text style={styles.placeholder}>No hay registros aún.</Text>
          )}
        </ScrollView>
      </View>

      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={closeModal}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                Agregar Registro de Alimentación
              </Text>
              <TouchableOpacity onPress={closeModal} style={styles.closeButton}>
                <Ionicons name="close" size={24} color={COLORS.gray} />
              </TouchableOpacity>
            </View>

            <View style={styles.modalBody}>
              <Text style={styles.inputLabel}>Descripción</Text>
              <TextInput
                style={styles.textInput}
                placeholder="Ej: Comida Master Cat de desayuno"
                value={description}
                onChangeText={setDescription}
                multiline
                maxLength={200}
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
                  maximumDate={new Date()}
                />
              )}
            </View>

            <View style={styles.modalFooter}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={closeModal}
                disabled={loading}>
                <Text style={styles.cancelButtonText}>Cancelar</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.addButton, loading && styles.addButtonDisabled]}
                onPress={handleAddRegister}
                disabled={loading}>
                <Text style={styles.addButtonText}>
                  {loading ? 'Agregando...' : 'Agregar'}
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
    backgroundColor: '#FFF9E5',
    padding: 16,
    borderRadius: MISC.borderRadius,
    gap: 10,
    elevation: 2,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    color: COLORS.foodText,
    fontWeight: 'bold',
    fontSize: MISC.midFontSize,
  },
  plusButton: {
    backgroundColor: COLORS.background,
    borderRadius: MISC.borderInnerRadius,
    padding: 6,
  },
  item: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.baseDk,
  },
  label: {
    fontSize: MISC.smallFontSize ?? 12,
    fontWeight: '600',
  },
  time: {
    fontSize: 12,
    color: COLORS.placeHolderText,
  },
  amount: {
    fontSize: MISC.smallFontSize ?? 12,
    fontStyle: 'italic',
    color: COLORS.gray,
    alignSelf: 'center',
  },
  placeholder: {
    fontSize: MISC.smallFontSize,
    color: COLORS.placeHolderText,
    marginTop: 10,
    fontStyle: 'italic',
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
    maxHeight: '80%',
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
    flex: 1,
  },
  closeButton: {
    padding: 4,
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
    minHeight: 80,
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
    backgroundColor: COLORS.background,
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
    fontSize: MISC.smallFontSize ?? 12,
    fontWeight: '600',
    color: COLORS.secondary,
  },
});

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
import { getRegisters, addRegister } from '@/lib/api';
import { PetRegisterResponse } from '@/constants/types';
import { FontAwesome5 } from '@expo/vector-icons';

export default function FeedBlock() {
  const { selectedPet } = usePetContext();
  const { token } = useAuthContext();
  const [registers, setRegisters] = useState<PetRegisterResponse['data']>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [description, setDescription] = useState('');
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [loading, setLoading] = useState(false);
  const [foodType, setFoodType] = useState<'Agua' | 'Alimento' | 'Snack'>(
    'Alimento',
  );
  const [showAll, setShowAll] = useState(false);

  const fetchRegisters = async () => {
    if (!selectedPet?.id) return;
    setRegisters([]);

    try {
      const response = await getRegisters(token, selectedPet.id.toString());
      if (!response.error && response.data) {
        const filtered = response.data.filter(reg => reg.tipo === 'food');
        const ordered = filtered.sort(
          (a, b) =>
            new Date(b.visitDate).getTime() - new Date(a.visitDate).getTime(),
        );
        setRegisters(ordered);
      }
    } catch (error) {
      console.error('Error cargando registros:', error);
    }
  };

  useEffect(() => {
    fetchRegisters();
  }, [selectedPet]);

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
        foodType,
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
      console.error('Error agregando registro:', error);
      Alert.alert('Error', 'Ocurrió un error inesperado');
    } finally {
      setLoading(false);
    }
  };

  const closeModal = () => {
    setModalVisible(false);
    setDescription('');
    setSelectedDate(new Date());
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: '2-digit',
    });
  };

  return (
    <>
      <View style={[styles.card, LIB.shadow]}>
        <View style={styles.header}>
          <Text style={styles.title}>Alimentación</Text>
          <TouchableOpacity
            style={styles.plusButton}
            onPress={() => setModalVisible(true)}>
            <Ionicons name="add" size={MISC.smallIconSize} color="#af8a4b" />
          </TouchableOpacity>
        </View>
        <ScrollView
          style={showAll ? styles.scrollExpanded : styles.scrollCompact}>
          {registers?.length === 0 ? (
            <Text style={styles.emptyText}>No hay alimentación registrada</Text>
          ) : (
            (showAll ? (registers ?? []) : (registers ?? []).slice(0, 2)).map(
              (reg, index) => (
                <View key={reg.id || index} style={styles.cardItem}>
                  <View style={styles.cardLeft}>
                    <View style={styles.iconCircle}>
                      <FontAwesome5
                        name={reg.nombre === 'Agua' ? 'tint' : 'utensils'}
                        size={20}
                        color={
                          reg.nombre === 'Agua' ? COLORS.darkBlue : COLORS.gold
                        }
                      />
                    </View>
                    <View>
                      <Text style={styles.cardTitle}>{reg.nombre}</Text>
                      <Text style={styles.cardSubtitle}>{reg.detalles}</Text>
                    </View>
                  </View>
                  <Text style={styles.cardDate}>
                    {formatDate(new Date(reg.visitDate))}
                  </Text>
                </View>
              ),
            )
          )}
        </ScrollView>

        <TouchableOpacity onPress={() => setShowAll(!showAll)}>
          <Text style={styles.linkText}>
            {showAll ? 'Ver menos' : 'Ver todos'}
          </Text>
        </TouchableOpacity>
      </View>

      {}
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
              <TouchableOpacity onPress={closeModal}>
                <Ionicons name="close" size={24} color={COLORS.gray} />
              </TouchableOpacity>
            </View>

            <View style={styles.modalBody}>
              <Text style={styles.inputLabel}>Tipo</Text>
              <View style={styles.typeSelector}>
                {['Agua', 'Alimento', 'Snack'].map(type => (
                  <TouchableOpacity
                    key={type}
                    style={[
                      styles.typeButton,
                      foodType === type && styles.typeButtonSelected,
                    ]}
                    onPress={() => setFoodType(type as any)}>
                    <Text
                      style={[
                        styles.typeButtonText,
                        foodType === type && styles.typeButtonTextSelected,
                      ]}>
                      {type}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.inputLabel}>Descripción</Text>
              <TextInput
                style={styles.textInput}
                placeholder="Ej: 200 gr Master Cat"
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
                  onChange={(_, date) => {
                    setShowDatePicker(false);
                    if (date) setSelectedDate(date);
                  }}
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
    marginHorizontal: 8,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    color: COLORS.gold,
    fontWeight: 'bold',
    fontSize: MISC.midFontSize,
  },
  plusButton: {
    backgroundColor: COLORS.background,
    borderRadius: MISC.borderInnerRadius,
    padding: 3,
  },
  cardItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 5,
  },
  cardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  cardTitle: {
    fontSize: 14,
  },
  cardSubtitle: {
    fontSize: 12,
    color: COLORS.labelText,
  },
  cardDate: {
    fontSize: 12,
    color: COLORS.labelText,
    fontStyle: 'italic',
  },
  iconCircle: {
    width: 34,
    height: 34,
    borderRadius: 12,
    backgroundColor: '#ffffff',
    justifyContent: 'center',
    alignItems: 'center',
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
    padding: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.baseDk,
  },
  modalTitle: {
    fontSize: MISC.largeFontSize,
    fontWeight: 'bold',
    color: COLORS.gold,
    flex: 1,
  },
  modalBody: {
    padding: 10,
  },
  inputLabel: {
    fontSize: MISC.smallFontSize,
    fontWeight: '600',
    marginBottom: 8,
    color: COLORS.gold,
  },
  textInput: {
    borderWidth: 1,
    borderColor: COLORS.baseDk,
    borderRadius: MISC.borderInnerRadius,
    padding: 12,
    fontSize: MISC.smallFontSize,
    marginBottom: 8,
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
    marginBottom: 8,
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
    backgroundColor: COLORS.gold,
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
    color: COLORS.background,
  },
  typeSelector: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 16,
  },
  typeButton: {
    flex: 1,
    paddingVertical: 10,
    borderWidth: 1,
    borderRadius: MISC.borderInnerRadius,
    borderColor: COLORS.gold,
    alignItems: 'center',
  },
  typeButtonSelected: {
    backgroundColor: COLORS.gold,
  },
  typeButtonText: {
    fontSize: MISC.smallFontSize,
    color: COLORS.gold,
    fontWeight: '500',
  },
  typeButtonTextSelected: {
    color: '#fff',
    fontWeight: 'bold',
  },
  linkText: {
    color: COLORS.gold,
    fontSize: MISC.minimumFontSize,
    textAlign: 'center',
    textDecorationLine: 'underline',
    marginTop: 6,
  },
  scrollCompact: {
    maxHeight: 200,
  },
  scrollExpanded: {
    maxHeight: '80%',
  },
  emptyText: {
    color: COLORS.labelText,
    fontStyle: 'italic',
    fontSize: 14,
  },
});

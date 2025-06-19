import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Modal,
  TextInput,
  Alert,
  Platform,
} from 'react-native';
import { FontAwesome, FontAwesome5 } from '@expo/vector-icons';
import Ionicons from '@expo/vector-icons/Ionicons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { COLORS, LIB, MISC } from '@/constants/styles';
import { useAuthContext } from '@/contexts/AuthContext';
import { usePetContext } from '@/contexts/PetContext';
import { addRegister } from '@/lib/api';

export default function QuickActions() {
  const { token } = useAuthContext();
  const { selectedPet } = usePetContext();

  const [modalVisible, setModalVisible] = useState(false);
  const [actionType, setActionType] = useState<
    'salud' | 'baño' | 'paseo' | null
  >(null);
  const [description, setDescription] = useState('');
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [loading, setLoading] = useState(false);
  const [bathOption, setBathOption] = useState<'baño' | 'baño antipulgas'>(
    'baño',
  );

  const openModal = (type: 'salud' | 'baño' | 'paseo') => {
    setActionType(type);
    setDescription('');
    setSelectedDate(new Date());
    setBathOption('baño');
    setModalVisible(true);
  };

  const closeModal = () => {
    setModalVisible(false);
    setActionType(null);
  };

  const formatDate = (date: Date) =>
    date.toLocaleDateString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });

  const handleDateChange = (event: any, date?: Date) => {
    if (Platform.OS === 'android') setShowDatePicker(false);
    if (date) setSelectedDate(date);
  };

  const handleSave = async () => {
    if (!selectedPet?.id) {
      Alert.alert('Error', 'No hay mascota seleccionada');
      return;
    }

    let finalDescription = '';
    let finalType = '';

    if (actionType === 'salud') {
      if (!description.trim()) {
        Alert.alert('Error', 'Por favor ingresa una descripción');
        return;
      }
      finalDescription = description.trim();
      finalType = 'salud';
    }

    if (actionType === 'baño') {
      finalDescription = bathOption;
      finalType = 'baño';
    }

    if (actionType === 'paseo') {
      finalDescription = 'paseo';
      finalType = 'paseo';
    }

    setLoading(true);
    try {
      const { error } = await addRegister(
        token,
        actionType!.charAt(0).toUpperCase() + actionType!.slice(1),
        `${finalDescription} - ${formatDate(selectedDate)}`,
        finalType,
        selectedPet.id,
      );

      if (error) {
        Alert.alert('Error', 'No se pudo guardar la acción');
      } else {
        Alert.alert('Éxito', 'Acción registrada con éxito');
        closeModal();
      }
    } catch {
      Alert.alert('Error', 'Ocurrió un error inesperado');
    } finally {
      setLoading(false);
    }
  };

  const getModalColor = () => {
    switch (actionType) {
      case 'salud':
        return COLORS.healthContainer;
      case 'baño':
        return COLORS.ShowerContainer;
      case 'paseo':
        return COLORS.rideContainer;
      default:
        return COLORS.base;
    }
  };

  const getTextColor = () => {
    switch (actionType) {
      case 'salud':
        return COLORS.healthText;
      case 'baño':
        return COLORS.showerText;
      case 'paseo':
        return COLORS.rideText;
      default:
        return COLORS.gray;
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Acciones rápidas</Text>
      <View style={styles.actionsRow}>
        <TouchableOpacity
          style={[
            styles.card,
            LIB.shadow,
            { backgroundColor: COLORS.healthContainer },
          ]}
          onPress={() => openModal('salud')}>
          <FontAwesome
            name="heartbeat"
            size={MISC.largeIconSize}
            color={COLORS.healthText}
          />
          <Text style={[styles.label, { color: COLORS.healthText }]}>
            Salud
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.card,
            LIB.shadow,
            { backgroundColor: COLORS.ShowerContainer },
          ]}
          onPress={() => openModal('baño')}>
          <FontAwesome5
            name="shower"
            size={MISC.largeIconSize}
            color={COLORS.showerText}
          />
          <Text style={[styles.label, { color: COLORS.showerText }]}>Baño</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.card,
            LIB.shadow,
            { backgroundColor: COLORS.rideContainer },
          ]}
          onPress={() => openModal('paseo')}>
          <FontAwesome5
            name="tree"
            size={MISC.largeIconSize}
            color={COLORS.rideText}
          />
          <Text style={[styles.label, { color: COLORS.rideText }]}>Paseo</Text>
        </TouchableOpacity>
      </View>

      {/* Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={closeModal}>
        <View style={styles.modalOverlay}>
          <View
            style={[styles.modalContent, { backgroundColor: getModalColor() }]}>
            <Text style={[styles.modalTitle, { color: getTextColor() }]}>
              Registrar {actionType}
            </Text>

            {actionType === 'salud' && (
              <TextInput
                style={styles.input}
                placeholder="Descripción"
                value={description}
                onChangeText={setDescription}
              />
            )}

            {actionType === 'baño' && (
              <View style={styles.selector}>
                {['Baño', 'Baño antipulgas'].map(option => (
                  <TouchableOpacity
                    key={option}
                    style={[
                      styles.optionButton,
                      {
                        backgroundColor:
                          bathOption === option
                            ? COLORS.showerText
                            : COLORS.base,
                        borderColor: COLORS.showerText,
                        borderWidth: 1,
                      },
                    ]}
                    onPress={() =>
                      setBathOption(option as 'baño' | 'baño antipulgas')
                    }>
                    <Text
                      style={{
                        color:
                          bathOption === option
                            ? COLORS.ShowerContainer
                            : COLORS.showerText,
                        fontWeight: 'bold',
                        textAlign: 'center',
                      }}>
                      {option}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}

            <TouchableOpacity
              style={styles.dateButton}
              onPress={() => setShowDatePicker(true)}>
              <Text style={styles.dateButtonText}>
                {formatDate(selectedDate)}
              </Text>
              <Ionicons name="calendar-outline" size={20} color={COLORS.gray} />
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

            <View style={styles.modalFooter}>
              <TouchableOpacity
                onPress={closeModal}
                style={styles.cancelButton}>
                <Text style={styles.cancelText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleSave}
                style={[
                  styles.saveButtonBase,
                  {
                    backgroundColor: loading
                      ? COLORS.placeHolderText
                      : getTextColor(),
                  },
                ]}
                disabled={loading}>
                <Text style={[styles.saveText, { color: COLORS.base }]}>
                  {loading ? 'Guardando...' : 'Guardar'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 12,
  },
  title: {
    color: COLORS.placeHolderText,
    fontSize: MISC.smallFontSize,
    fontWeight: '600',
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  card: {
    flex: 1,
    borderRadius: MISC.borderRadius,
    padding: 14,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  label: {
    fontWeight: '600',
    fontSize: MISC.smallFontSize,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '90%',
    maxWidth: 400,
    padding: 20,
    borderRadius: MISC.borderRadius,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  input: {
    backgroundColor: COLORS.baseLt,
    padding: 10,
    borderRadius: 8,
    marginBottom: 16,
    fontSize: 14,
  },
  selector: {
    flexDirection: 'column',
    gap: 10,
    marginBottom: 16,
  },
  optionButton: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  dateButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.base,
    padding: 10,
    borderRadius: 8,
    marginBottom: 16,
  },
  dateButtonText: {
    fontSize: 14,
    color: COLORS.gray,
  },
  modalFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: COLORS.base,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelText: {
    fontWeight: '600',
    color: COLORS.gray,
  },
  saveButtonBase: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  saveText: {
    fontWeight: '600',
  },
});

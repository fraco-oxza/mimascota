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
import { Picker } from '@react-native-picker/picker';

export default function QuickActions() {
  const { token } = useAuthContext();
  const { selectedPet } = usePetContext();

  const [modalVisible, setModalVisible] = useState(false);
  const [actionType, setActionType] = useState<
    'salud' | 'baño' | 'paseo' | 'necesidades' | null
  >(null);
  const [description, setDescription] = useState('');
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [loading, setLoading] = useState(false);
  const [bathOption, setBathOption] = useState<'baño' | 'baño antipulgas'>(
    'baño',
  );
  const [duracionPaseo, setDuracionPaseo] = useState('');
  const [healthSubtype, setHealthSubtype] = useState<
    | 'default'
    | 'control'
    | 'vacuna'
    | 'medicamento'
    | 'enfermedad'
    | 'sintomas'
    | 'otro'
  >('control');
  const [necesidadTipo, setNecesidadTipo] = useState<'pipí' | 'popó' | 'ambos'>(
    'pipí',
  );
  const [necesidadEstado, setNecesidadEstado] = useState<'normal' | 'anormal'>(
    'normal',
  );
  const [descripcionIrregularidad, setDescripcionIrregularidad] = useState('');

  const [medicamento, setMedicamento] = useState('');
  const [dosis, setDosis] = useState('');
  const [vacuna, setVacuna] = useState('');
  const [sintomas, setSintomas] = useState('');
  const [enfermedad, setEnfermedad] = useState('');
  const [otroTexto, setOtroTexto] = useState('');

  const openModal = (type: 'salud' | 'baño' | 'paseo' | 'necesidades') => {
    // @ts-ignore
    setActionType(type);
    setDescription('');
    setSelectedDate(new Date());
    setModalVisible(true);

    if (type === 'salud') {
      setMedicamento('');
      setDosis('');
      setVacuna('');
      setSintomas('');
      setEnfermedad('');
    }
    if (type === 'paseo') {
      setDuracionPaseo('');
    }
    if (type === 'baño') {
      setBathOption('baño');
    }
    if (type === 'necesidades') {
      setNecesidadTipo('pipí');
      setNecesidadEstado('normal');
      setDescripcionIrregularidad('');
    }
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
      finalType = 'salud';
      if (healthSubtype === 'default') {
        Alert.alert('Error', 'Por favor selecciona un tipo de acción de salud');
        return;
      }

      switch (healthSubtype) {
        case 'control':
          finalDescription = 'Control veterinario';
          break;
        case 'vacuna':
          if (!vacuna.trim()) {
            Alert.alert('Error', 'Ingresa el nombre de la vacuna');
            return;
          }
          finalDescription = `Vacuna: ${vacuna.trim()}`;
          break;
        case 'medicamento':
          if (!medicamento.trim() || !dosis.trim()) {
            Alert.alert(
              'Error',
              'Ingresa el nombre y la dosis del medicamento',
            );
            return;
          }
          finalDescription = `Medicamento: ${medicamento.trim()}, Dosis: ${dosis.trim()}`;
          break;
        case 'enfermedad':
          if (!enfermedad.trim()) {
            Alert.alert('Error', 'Ingresa el nombre de la enfermedad');
            return;
          }
          finalDescription = `Enfermedad: ${enfermedad.trim()}`;
          break;
        case 'sintomas':
          if (!sintomas.trim()) {
            Alert.alert('Error', 'Describe los síntomas');
            return;
          }
          finalDescription = `Sintomas: ${sintomas.trim()}`;
          break;
        case 'otro':
          if (!otroTexto.trim()) {
            Alert.alert('Error', 'Por favor describe el motivo');
            return;
          }
          finalDescription = `Síntomas: ${sintomas.trim()}`;
          break;
      }
    }

    if (actionType === 'baño') {
      finalDescription = bathOption;
      finalType = 'baño';
    }

    if (actionType === 'paseo') {
      finalType = 'paseo';
      if (duracionPaseo.trim()) {
        finalDescription = `Duración: ${duracionPaseo.trim()} min`;
      } else {
        finalDescription = 'Paseo sin duración';
      }
    }

    if (actionType === 'necesidades') {
      finalType = 'necesidades';
      if (necesidadEstado === 'anormal' && !descripcionIrregularidad.trim()) {
        Alert.alert('Error', 'Describe la irregularidad');
        return;
      }
      finalDescription = `Tipo: ${necesidadTipo}, Estado: ${necesidadEstado}${
        necesidadEstado === 'anormal'
          ? `, Detalle: ${descripcionIrregularidad.trim()}`
          : ''
      }`;
    }

    setLoading(true);
    try {
      const { error } = await addRegister(
        token,
        Number(selectedPet.id),
        actionType!.charAt(0).toUpperCase() + actionType!.slice(1),
        finalType,
        selectedDate.toISOString(),
        finalDescription,
      );

      if (error) {
        Alert.alert('Error', error);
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
    if (actionType === 'salud') {
      return COLORS.lightPink;
    } else if (actionType === 'baño') {
      return COLORS.lightBlue;
    } else if (actionType === 'paseo') {
      return COLORS.lightGreen;
    } else if (actionType === 'necesidades') {
      return COLORS.lightBrown;
    } else {
      return COLORS.base;
    }
  };

  const getTextColor = () => {
    if (actionType === 'salud') {
      return COLORS.darkRed;
    } else if (actionType === 'baño') {
      return COLORS.darkBlue;
    } else if (actionType === 'paseo') {
      return COLORS.darkGreen;
    } else if (actionType === 'necesidades') {
      return COLORS.darkBrown;
    } else {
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
            { backgroundColor: COLORS.lightPink },
          ]}
          onPress={() => openModal('salud')}>
          <FontAwesome
            name="heartbeat"
            size={MISC.largeIconSize}
            color={COLORS.darkRed}
          />
          <Text style={[styles.label, { color: COLORS.darkRed }]}>Salud</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.card,
            LIB.shadow,
            { backgroundColor: COLORS.lightBlue },
          ]}
          onPress={() => openModal('baño')}>
          <FontAwesome5
            name="shower"
            size={MISC.largeIconSize}
            color={COLORS.darkBlue}
          />
          <Text style={[styles.label, { color: COLORS.darkBlue }]}>Baño</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.card,
            LIB.shadow,
            { backgroundColor: COLORS.lightGreen },
          ]}
          onPress={() => openModal('paseo')}>
          <FontAwesome5
            name="tree"
            size={MISC.largeIconSize}
            color={COLORS.darkGreen}
          />
          <Text style={[styles.label, { color: COLORS.darkGreen }]}>Paseo</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.card,
            LIB.shadow,
            { backgroundColor: COLORS.lightBrown },
          ]}
          onPress={() => openModal('necesidades' as any)}>
          <FontAwesome5
            name="poop"
            size={MISC.largeIconSize}
            color={COLORS.darkBrown}
          />
          <Text style={[styles.label, { color: COLORS.darkBrown }]}>WC</Text>
        </TouchableOpacity>
      </View>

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
            {actionType === 'paseo' && (
              <View style={styles.stepperContainer}>
                <Text style={styles.label}>Duración del paseo (min):</Text>
                <View style={styles.stepperControls}>
                  <TouchableOpacity
                    onPress={() => {
                      const nueva = Math.max(
                        0,
                        Number(duracionPaseo || '0') - 1,
                      );
                      setDuracionPaseo(nueva === 0 ? '' : String(nueva));
                    }}
                    style={styles.stepButton}>
                    <Text style={styles.stepText}>−</Text>
                  </TouchableOpacity>

                  <TextInput
                    style={styles.stepInput}
                    value={duracionPaseo}
                    placeholder="0"
                    keyboardType="numeric"
                    onChangeText={text => {
                      const soloNumeros = text.replace(/[^0-9]/g, '');
                      setDuracionPaseo(soloNumeros);
                    }}
                  />

                  <TouchableOpacity
                    onPress={() => {
                      const nueva = Number(duracionPaseo || '0') + 1;
                      setDuracionPaseo(String(nueva));
                    }}
                    style={styles.stepButton}>
                    <Text style={styles.stepText}>+</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}

            {actionType === 'salud' && (
              <>
                <View style={styles.pickerWrapper}>
                  <Picker
                    selectedValue={healthSubtype}
                    onValueChange={value => setHealthSubtype(value)}
                    dropdownIconColor={getTextColor()}>
                    <Picker.Item label="Control veterinario" value="control" />
                    <Picker.Item label="Vacuna" value="vacuna" />
                    <Picker.Item label="Medicamento" value="medicamento" />
                    <Picker.Item label="Enfermedad" value="enfermedad" />
                    <Picker.Item label="Síntomas" value="sintomas" />
                    <Picker.Item label="Otro" value="otro" />
                  </Picker>
                </View>

                {healthSubtype === 'vacuna' && (
                  <TextInput
                    style={styles.input}
                    placeholder="Nombre de la vacuna"
                    value={vacuna}
                    onChangeText={setVacuna}
                  />
                )}

                {healthSubtype === 'medicamento' && (
                  <>
                    <TextInput
                      style={styles.input}
                      placeholder="Nombre del medicamento"
                      value={medicamento}
                      onChangeText={setMedicamento}
                    />
                    <TextInput
                      style={styles.input}
                      placeholder="Dosis"
                      value={dosis}
                      onChangeText={setDosis}
                    />
                  </>
                )}

                {healthSubtype === 'enfermedad' && (
                  <TextInput
                    style={styles.input}
                    placeholder="Nombre de la enfermedad"
                    value={enfermedad}
                    onChangeText={setEnfermedad}
                  />
                )}

                {healthSubtype === 'sintomas' && (
                  <TextInput
                    style={styles.input}
                    placeholder="Describe los síntomas"
                    value={sintomas}
                    onChangeText={setSintomas}
                    multiline
                  />
                )}
                {healthSubtype === 'otro' && (
                  <TextInput
                    style={styles.input}
                    placeholder="Describe el motivo"
                    value={otroTexto}
                    onChangeText={setOtroTexto}
                    multiline
                  />
                )}
              </>
            )}

            {actionType === 'baño' && (
              <View style={styles.selector}>
                {['baño', 'baño antipulgas'].map(option => (
                  <TouchableOpacity
                    key={option}
                    style={[
                      styles.optionButton,
                      {
                        backgroundColor:
                          bathOption === option ? COLORS.darkBlue : COLORS.base,
                        borderColor: COLORS.darkBlue,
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
                            ? COLORS.lightBlue
                            : COLORS.darkBlue,
                        fontWeight: 'bold',
                        textAlign: 'center',
                      }}>
                      {option.charAt(0).toUpperCase() + option.slice(1)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
            {actionType === 'necesidades' && (
              <>
                <Text style={styles.label}>Tipo:</Text>
                <View style={styles.selector}>
                  {['pipí', 'popó', 'ambos'].map(option => (
                    <TouchableOpacity
                      key={option}
                      style={[
                        styles.optionButton,
                        {
                          backgroundColor:
                            necesidadTipo === option
                              ? COLORS.darkBrown
                              : COLORS.base,
                          borderColor: COLORS.darkBrown,
                          borderWidth: 1,
                        },
                      ]}
                      onPress={() =>
                        setNecesidadTipo(option as 'pipí' | 'popó' | 'ambos')
                      }>
                      <Text
                        style={
                          necesidadTipo === option
                            ? styles.optionTextSelected
                            : styles.optionTextUnselected
                        }>
                        {option}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <Text style={styles.label}>Estado:</Text>
                <View style={styles.selector}>
                  {['normal', 'anormal'].map(option => (
                    <TouchableOpacity
                      key={option}
                      style={[
                        styles.optionButton,
                        {
                          backgroundColor:
                            necesidadEstado === option
                              ? COLORS.darkBrown
                              : COLORS.base,
                          borderColor: COLORS.darkBrown,
                          borderWidth: 1,
                        },
                      ]}
                      onPress={() =>
                        setNecesidadEstado(option as 'normal' | 'anormal')
                      }>
                      <Text
                        style={{
                          color:
                            necesidadEstado === option
                              ? '#FFF5E5'
                              : COLORS.darkBrown,
                          fontWeight: 'bold',
                          textAlign: 'center',
                        }}>
                        {option === 'normal' ? 'Normal' : 'Anormal'}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                {necesidadEstado === 'anormal' && (
                  <TextInput
                    style={styles.input}
                    placeholder="Describe la irregularidad (ej. diarrea)"
                    value={descripcionIrregularidad}
                    onChangeText={setDescripcionIrregularidad}
                    multiline
                  />
                )}
              </>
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
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 16,
    justifyContent: 'center',
    alignItems: 'center',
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
  pickerWrapper: {
    backgroundColor: COLORS.base,
    borderRadius: 8,
    marginBottom: 16,
  },
  stepperContainer: {
    marginBottom: 16,
    alignItems: 'center',
  },
  stepperControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    gap: 16,
  },
  stepButton: {
    backgroundColor: COLORS.base,
    paddingVertical: 6,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  stepText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.gray,
  },
  durationValue: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.darkGreen,
  },
  stepInput: {
    backgroundColor: COLORS.baseLt,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.darkGreen,
    minWidth: 60,
  },
  optionTextSelected: {
    color: COLORS.lightBrown,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  optionTextUnselected: {
    color: COLORS.darkBrown,
    fontWeight: 'bold',
    textAlign: 'center',
  },
});

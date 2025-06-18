import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import React, { useEffect, useState } from 'react';
import Ionicons from '@expo/vector-icons/Ionicons';
import { COLORS, LIB, MISC } from '@/constants/styles';
import { usePetContext } from '@/contexts/PetContext';
import { useAuthContext } from '@/contexts/AuthContext';
import { getRegister } from '@/lib/api';
import { PetRegisterResponse } from '@/constants/types';
import { router } from 'expo-router';

export default function FeedBlock() {
  const { selectedPet } = usePetContext();
  const { token } = useAuthContext();
  const [registers, setRegisters] = useState<PetRegisterResponse['data']>([]);

  const fetchRegisters = async () => {
    if (!selectedPet?.id) return;
    const { data, error } = await getRegister(token, selectedPet?.id);

    if (!error && data) {
      setRegisters(data);
    }
  };

  useEffect(() => {
    fetchRegisters();
  }, [selectedPet]);
  //AKI TENGO QUE PENSAR SI AGREGO O NO UNA VENTANA APARTE PARA CREAR ESE REGISTRO O EN VD SOLO UNA VENTANA FLOTANTE
  const goToFeedRegister = () => {
    router.push('/feed-register');
  };

  return (
    <View style={[styles.card, LIB.shadow]}>
      <View style={styles.header}>
        <Text style={styles.title}>Alimentación</Text>
        <TouchableOpacity style={styles.plusButton} onPress={goToFeedRegister}>
          <Ionicons name="add" size={MISC.smallIconSize} color="#af8a4b" />
        </TouchableOpacity>
      </View>

      <ScrollView style={{ maxHeight: 200 }}>
        {registers.length > 0 ? (
          registers.map((reg, index) => (
            <View key={index} style={styles.item}>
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
    fontSize: 13,
    color: COLORS.placeHolderText,
    marginTop: 10,
    fontStyle: 'italic',
  },
});

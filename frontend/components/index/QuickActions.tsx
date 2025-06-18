import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { FontAwesome, FontAwesome5 } from '@expo/vector-icons';
import { COLORS, LIB, MISC } from '@/constants/styles';
import { router } from 'expo-router';

export default function QuickActions() {
  const handlePress = (action: string) => {
    router.push(`/${action}-register`);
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
          onPress={() => handlePress('salud')}>
          <FontAwesome
            name="heartbeat"
            size={MISC.largeIconSize}
            color="#941515"
          />
          <Text style={[styles.label, { color: '#941515' }]}>Salud</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.card,
            LIB.shadow,
            { backgroundColor: COLORS.ShowerContainer },
          ]}
          onPress={() => handlePress('baño')}>
          <FontAwesome5
            name="shower"
            size={MISC.largeIconSize}
            color="#1D5B82"
          />
          <Text style={[styles.label, { color: '#1D5B82' }]}>Baño</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.card,
            LIB.shadow,
            { backgroundColor: COLORS.rideContainer },
          ]}
          onPress={() => handlePress('paseo')}>
          <FontAwesome5 name="tree" size={MISC.largeIconSize} color="#207325" />
          <Text style={[styles.label, { color: '#207325' }]}>Paseo</Text>
        </TouchableOpacity>
      </View>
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
});

import { Image, StyleSheet, Text, TouchableNativeFeedback, View } from 'react-native';
import { COLORS, LIB, MISC } from '@/constants/styles';
import { PawPrint } from 'lucide-react-native';
import React from 'react';

interface Props {
  name?: string;
  isPressable: boolean;
  onPress?: () => void;
  imageUrl?: string;
  small?: boolean;
  isActive: boolean;
}

export default function SelectPetButton({
                                          name,
                                          isPressable,
                                          onPress,
                                          imageUrl,
                                          small = false,
                                          isActive,
                                        }: Props) {
  const buttonSize = small ? 80 : 125;

  return (
    <View style={styles.container}>
      <View style={[styles.buttonContainer, { borderRadius: buttonSize }]}>
        <TouchableNativeFeedback disabled={!isPressable} onPress={onPress}>
          {imageUrl ? (
            <Image
              source={{ uri: imageUrl }}
              style={[
                styles.image,
                LIB.accentShadow,
                {
                  width: buttonSize,
                  height: buttonSize,
                  borderRadius: buttonSize,
                },
                isActive
                  ? { borderColor: COLORS.accent }
                  : { borderColor: COLORS.primary },
              ]}
            />
          ) : (
            <View
              style={[
                styles.image,
                styles.imageNotFound,
                {
                  width: buttonSize,
                  height: buttonSize,
                  borderRadius: buttonSize,
                },
                isActive
                  ? { borderColor: COLORS.accent }
                  : { borderColor: COLORS.primary },
              ]}>
              <PawPrint
                color={COLORS.placeHolderText}
                size={MISC.largerIconSize}
                style={styles.icon}
              />
            </View>
          )}
        </TouchableNativeFeedback>
      </View>
      {name && (
        <Text
          style={[
            styles.text,
            isActive
              ? { color: COLORS.accent }
              : { color: COLORS.placeHolderText },
          ]}>
          {name}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  image: {
    borderWidth: 3,
    justifyContent: 'center',
    alignItems: 'center',
  },
  imageNotFound: {
    backgroundColor: COLORS.base,
  },
  icon: {
    transform: [{ rotateZ: '-55deg' }],
  },
  buttonContainer: {
    overflow: 'hidden',
  },
  container: {
    justifyContent: 'center',
    alignItems: 'center',
    width: 'auto',
  },
  text: {
    fontSize: MISC.smallFontSize,
  },
});

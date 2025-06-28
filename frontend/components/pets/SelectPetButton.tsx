import {
  Image,
  StyleSheet,
  Text,
  TouchableNativeFeedback,
  View,
} from 'react-native';
import { COLORS, LIB, MISC } from '@/constants/styles';
import {
  Bird,
  Cat,
  Dog,
  Fish,
  PawPrint,
  Rat,
  Turtle,
} from 'lucide-react-native';
import React from 'react';
import { PET_TYPES } from '@/constants/types';

interface Props {
  name?: string;
  type: typeof PET_TYPES | undefined;
  isPressable: boolean;
  onPress?: () => void;
  imageUrl?: string;
  small?: boolean;
  isActive: boolean;
}

export default function SelectPetButton({
  name,
  type,
  isPressable,
  onPress,
  imageUrl,
  small = false,
  isActive,
}: Props) {
  const buttonSize = small ? 80 : 125;
  let petIcon;

  switch (type) {
    case 'DOG': {
      petIcon = (
        <Dog
          color={COLORS.placeHolderText}
          size={small ? MISC.largeIconSize : MISC.largestIconSize}
          style={styles.icon}
        />
      );
      break;
    }
    case 'CAT': {
      petIcon = (
        <Cat
          color={COLORS.placeHolderText}
          size={small ? MISC.largeIconSize : MISC.largestIconSize}
          style={styles.icon}
        />
      );
      break;
    }
    case 'FISH': {
      petIcon = (
        <Fish
          color={COLORS.placeHolderText}
          size={small ? MISC.largeIconSize : MISC.largestIconSize}
          style={styles.icon}
        />
      );
      break;
    }
    case 'BIRD': {
      petIcon = (
        <Bird
          color={COLORS.placeHolderText}
          size={small ? MISC.largeIconSize : MISC.largestIconSize}
          style={styles.icon}
        />
      );
      break;
    }
    case 'REPTILE': {
      petIcon = (
        <Turtle
          color={COLORS.placeHolderText}
          size={small ? MISC.largeIconSize : MISC.largestIconSize}
          style={styles.icon}
        />
      );
      break;
    }
    case 'RODENT': {
      petIcon = (
        <Rat
          color={COLORS.placeHolderText}
          size={small ? MISC.largeIconSize : MISC.largestIconSize}
          style={styles.icon}
        />
      );
      break;
    }
    default: {
      petIcon = (
        <PawPrint
          color={COLORS.placeHolderText}
          size={small ? MISC.largeIconSize : MISC.largestIconSize}
          style={styles.iconPaw}
        />
      );
    }
  }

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
              {petIcon}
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
  icon: {},
  iconPaw: {
    transform: [
      {
        rotateZ: '-50deg',
      },
    ],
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

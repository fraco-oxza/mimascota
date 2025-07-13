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
import React, { useEffect, useState } from 'react';
import { PET_TYPES } from '@/constants/types';
import { blobToDataUri, getPetImage } from '@/lib/api';
import LoadingIndicator from '@/components/ui/LoadingIndicator';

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
  const [imageUri, setImageUri] = useState<string | undefined>(undefined);
  const [isImageLoading, setIsImageLoading] = useState(true);
  const buttonSize = small ? 80 : 125;
  let petIcon;

  useEffect(() => {
    const loadImage = async () => {
      setIsImageLoading(true);

      if (!imageUrl) {
        setImageUri(undefined);
        setIsImageLoading(false);

        return;
      }

      const response = await getPetImage(imageUrl);

      if (response.error || response.data == null) {
        setImageUri(undefined);
        setIsImageLoading(false);

        return;
      }

      if (response.data instanceof Blob) {
        try {
          const dataUri = await blobToDataUri(response.data);
          setImageUri(dataUri);
        } catch (conversionError) {
          console.log('Error converting blob to data URI:', conversionError);
        }
      }

      setIsImageLoading(false);
    };

    loadImage();
  }, [imageUrl]);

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
            <View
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
              ]}>
              {isImageLoading && <LoadingIndicator size={small ? 'small' : 'large'} />}
              {!isImageLoading && (
                <Image
                  source={{ uri: imageUri }}
                  style={[
                    styles.image,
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
              )}
            </View>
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
    minWidth: 100,
  },
  text: {
    fontSize: MISC.smallFontSize,
  },
});

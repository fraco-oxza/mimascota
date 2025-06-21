import { StyleSheet, TextInput, View } from 'react-native';
import { COLORS, MISC } from '@/constants/styles';
import React from 'react';
import Ionicons from '@expo/vector-icons/Ionicons';

type InputFieldProps = {
  placeholder: string;
  value: any;
  setValue: React.Dispatch<React.SetStateAction<any>>;
};

export default function InputField({
  placeholder,
  value,
  setValue,
}: InputFieldProps) {
  return (
    <View style={styles.container}>
      <Ionicons
        name={'search'}
        color={COLORS.gray}
        size={MISC.smallIconSize}
        style={styles.icon}></Ionicons>
      <TextInput
        inlineImageLeft="search_icon"
        placeholder={placeholder}
        inputMode={'text'}
        style={[styles.textField]}
        maxLength={40}
        value={value}
        onChangeText={setValue}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  textField: {
    flex: 1,
    width: '100%',
    padding: 0,
    margin: 0,
    fontSize: MISC.smallFontSize,
    height: 45,
  },
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    backgroundColor: COLORS.baseLt,
    borderRadius: MISC.borderInnerRadius,
    borderColor: COLORS.primary,
    borderWidth: 1,
    paddingVertical: 0,
    paddingHorizontal: 15,
  },
  icon: {
    marginRight: 10,
  },
});

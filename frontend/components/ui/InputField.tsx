import { InputModeOptions, StyleSheet, Text, TextInput, View } from 'react-native';
import { COLORS, MISC } from '@/constants/styles';
import React, { useState } from 'react';
import IconButton from '@/components/ui/IconButton';

type InputFieldProps = {
  label?: string;
  placeholder: string;
  isSecure?: boolean;
  inputMode?: 'none' | 'text' | 'email' | 'decimal' | 'numeric' | 'tel' | 'url';
  value: any;
  setValue: React.Dispatch<React.SetStateAction<any>>;
  small?: boolean;
  editable?: boolean;
  errorMsg?: string;
  optional?: boolean;
  labelStyle?: any;
  large?: boolean;
};

export default function InputField({
                                     label,
                                     placeholder,
                                     inputMode,
                                     isSecure = false,
                                     value,
                                     setValue,
                                     small = false,
                                     editable = true,
                                     errorMsg,
                                     optional = false,
                                     labelStyle,
                                     large = false,
                                   }: InputFieldProps) {
  const inputModeText = (inputMode ?? 'text') as InputModeOptions;
  const [showPassword, setShowPassword] = useState(false);
  const maxLength = large ? undefined : 40;
  const textAlign = large ? 'top' : 'center';

  return (
    <View style={styles.container}>
      <View style={styles.labelContainer}>
        {label && <Text style={[styles.label, labelStyle]}>{label}</Text>}
        {optional && <Text style={styles.optional}>(Opcional)</Text>}
      </View>
      <View>
        <View>
          {isSecure && (
            <IconButton
              iconColor={COLORS.accent}
              iconName={showPassword ? 'eye-off' : 'eye'}
              iconSize={'small'}
              onPress={() => setShowPassword(!showPassword)}
              style={styles.showPassword}
            />
          )}
          <TextInput
            placeholder={placeholder}
            inputMode={inputModeText}
            style={[
              styles.textField,
              small ? styles.smallField : null,
              large ? styles.largeField : null,
            ]}
            maxLength={maxLength}
            secureTextEntry={isSecure && !showPassword}
            value={value}
            onChangeText={setValue}
            editable={editable}
            textAlignVertical={textAlign}
            multiline={large}
          />
        </View>
        {errorMsg && <Text style={styles.errorText}>{errorMsg}</Text>}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  textField: {
    width: '100%',
    backgroundColor: COLORS.baseLt,
    borderRadius: MISC.borderInnerRadius,
    borderColor: COLORS.primary,
    borderWidth: 1,
    height: 45,
    fontSize: MISC.smallFontSize,
    paddingLeft: 10,
    paddingTop: 0,
    paddingBottom: 0,
    marginTop: 5,
  },
  smallField: {
    width: '50%',
  },
  largeField: {
    paddingTop: 5,
    height: 100,
    minHeight: 100,
  },
  container: {
    width: '100%',
  },
  label: {
    fontSize: MISC.midFontSize,
  },
  errorText: {
    marginLeft: 'auto',
    color: COLORS.red,
    fontSize: MISC.smallFontSize,
    marginTop: 1,
  },
  optional: {
    fontSize: MISC.smallFontSize,
    color: COLORS.placeHolderText,
  },
  labelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    gap: 5,
  },
  showPassword: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
    height: 'auto',
    top: '50%',
    right: 0,
    marginRight: 5,
    transform: [{ translateY: '-40%' }],
  },
});

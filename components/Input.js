import React from 'react';
import { TextInput, StyleSheet } from 'react-native';

export default function Input({ 
  placeholder, 
  value, 
  onChangeText, 
  secureTextEntry,
  keyboardType,
  maxLength,
  style,
  editable = true,
  ...props 
}) {
  return (
    <TextInput
      style={[styles.input, style, !editable && styles.inputDisabled]}
      placeholder={placeholder}
      placeholderTextColor="#8A8A8A"
      value={value}
      onChangeText={onChangeText}
      secureTextEntry={secureTextEntry}
      keyboardType={keyboardType}
      maxLength={maxLength}
      editable={editable}
      {...props}
    />
  );
}

const styles = StyleSheet.create({
  input: {
    height: 50,
    borderWidth: 0,
    borderRadius: 8,
    paddingHorizontal: 15,
    marginBottom: 5,
    backgroundColor: '#1C1C1C',
    color: '#FFFFFF',
    fontSize: 16,
  },
  inputDisabled: {
    backgroundColor: '#2B2B2B',
    opacity: 0.7,
  },
});

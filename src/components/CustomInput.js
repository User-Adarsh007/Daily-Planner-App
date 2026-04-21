import React from 'react';
import { TextInput, StyleSheet, View, Text } from 'react-native';

export default function CustomInput({ value, onChangeText, placeholder, secureTextEntry, error }) {
  return (
    <View style={styles.container}>
      <TextInput
        style={[styles.input, error ? styles.errorBorder : null]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        secureTextEntry={secureTextEntry}
      />
      {error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: 15 },
  input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 12 },
  errorBorder: { borderColor: 'red' },
  errorText: { color: 'red', fontSize: 12 }
});
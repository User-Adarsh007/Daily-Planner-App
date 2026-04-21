import React, { useState } from 'react';
import { View, StyleSheet, Alert, ScrollView } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import CustomInput from '../components/CustomInput';
import CustomButton from '../components/CustomButton';

export default function RegistrationScreen({ navigation }) {
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });

  const handleRegister = async () => {
    const emailRegex = /\S+@\S+\.\S+/;
    if (!form.name) return Alert.alert("Error", "Name is required"); 
    if (!emailRegex.test(form.email)) return Alert.alert("Error", "Invalid Email"); 
    if (form.password.length < 6) return Alert.alert("Error", "Password too short"); 
    if (form.password !== form.confirm) return Alert.alert("Error", "Passwords mismatch"); 

    const existingUsers = await AsyncStorage.getItem('users');
    const users = existingUsers ? JSON.parse(existingUsers) : [];

    if (users.find(u => u.email === form.email))
         {
      return Alert.alert("Error", "Email already exists");
    }

    users.push({ name: form.name, email: form.email, password: form.password });
    await AsyncStorage.setItem('users', JSON.stringify(users)); 
    Alert.alert("Success", "Account Created");
    navigation.navigate('Login');
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <CustomInput placeholder="Full Name" onChangeText={t => setForm({...form, name: t})} />
      <CustomInput placeholder="Email" onChangeText={t => setForm({...form, email: t})} />
      <CustomInput placeholder="Password" secureTextEntry onChangeText={t => setForm({...form, password: t})} />
      <CustomInput placeholder="Confirm Password" secureTextEntry onChangeText={t => setForm({...form, confirm: t})} />
      <CustomButton title="Register" onPress={handleRegister} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({ container: { padding: 20 } });
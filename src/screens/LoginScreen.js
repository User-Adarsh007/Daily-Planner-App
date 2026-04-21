import React, { useState } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { useDispatch } from 'react-redux';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { login } from '../redux/userSlice';
import CustomInput from '../components/CustomInput';
import CustomButton from '../components/CustomButton';

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const dispatch = useDispatch();

  const handleLogin = async () => {
    if (!email || !password) return Alert.alert("Error", "Fill all fields");
    const data = await AsyncStorage.getItem('users');
    const users = data ? JSON.parse(data) : [];
    const user = users.find(u => u.email === email && u.password === password); 

    if (user) {
      const session = { name: user.name, email: user.email };
      await AsyncStorage.setItem('userSession', JSON.stringify(session)); 
      dispatch(login(session));
    } else {
      Alert.alert("Error", "Invalid credentials");
    }
  };

  return (
    <View style={styles.container}>
      <CustomInput placeholder="Email" onChangeText={setEmail} />
      <CustomInput placeholder="Password" secureTextEntry onChangeText={setPassword} />
      <CustomButton title="Login" onPress={handleLogin} />
      <CustomButton title="Go to Register" onPress={() => navigation.navigate('Register')} color="#666" />
    </View>
  );
}

const styles = StyleSheet.create({ container: { flex: 1, padding: 20, justifyContent: 'center' } });
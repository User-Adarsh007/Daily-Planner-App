import React, { useState } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { useSelector } from 'react-redux';
import AsyncStorage from '@react-native-async-storage/async-storage';
import CustomInput from '../components/CustomInput';
import CustomButton from '../components/CustomButton';

export default function AddTaskScreen({ navigation }) {
  const user = useSelector(state => state.user.userInfo);
  const [task, setTask] = useState({ title: '', description: '', time: '' });

  const handleSaveTask = async () => {
    if (!task.title || !task.time) {
      return Alert.alert("Error", "Title and Time are required");
    }

    // Time validation (HH:mm format)
    const timeRegex = /^([01]\d|2[0-3]):?([0-5]\d)$/;
    if (!timeRegex.test(task.time)) {
      return Alert.alert("Error", "Invalid time format (HH:mm)");
    }

    try {
      const key = `tasks_${user.email}`;
      const existingTasks = await AsyncStorage.getItem(key);
      const tasks = existingTasks ? JSON.parse(existingTasks) : [];
      
      tasks.push({ ...task, id: Date.now().toString(), status: 'Pending' });
      
      await AsyncStorage.setItem(key, JSON.stringify(tasks));
      navigation.goBack(); 
    } catch (e) {
      Alert.alert("Error", "Could not save task");
    }
  };

  return (
    <View style={styles.container}>
      <CustomInput placeholder="Task Title" onChangeText={t => setTask({...task, title: t})} />
      <CustomInput placeholder="Description (Optional)" onChangeText={t => setTask({...task, description: t})} />
      <CustomInput placeholder="Due Time (e.g. 14:30)" onChangeText={t => setTask({...task, time: t})} />
      <CustomButton title="Save Task" onPress={handleSaveTask} />
    </View>
  );
}

const styles = StyleSheet.create({ container: { flex: 1, padding: 20 } });
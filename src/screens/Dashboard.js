import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { logout } from '../redux/userSlice';
import CustomButton from '../components/CustomButton';
import CustomInput from '../components/CustomInput';
import { handleDailyReset, filterTasks } from '../utils/taskHelpers';

export default function Dashboard({ navigation }) {
  const user = useSelector(state => state.user.userInfo);
  const dispatch = useDispatch();

  const [tasks, setTasks] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('All');

  const initializeDashboard = async () => {
    if (!user || !user.email) return;

    try {
      await handleDailyReset(user.email);
      const data = await AsyncStorage.getItem(`tasks_${user.email}`);
      setTasks(data ? JSON.parse(data) : []);
    } catch (e) {
      console.error("Error loading dashboard", e);
    }
  };

  useEffect(() => {
    if (user) {
      initializeDashboard();
      const unsubscribe = navigation.addListener('focus', initializeDashboard);
      return unsubscribe;
    }
  }, [navigation, user]);

  const toggleComplete = async (taskId) => {
    const updatedTasks = tasks.map(t => 
      t.id === taskId ? { ...t, status: t.status === 'Completed' ? 'Pending' : 'Completed' } : t
    );
    setTasks(updatedTasks);
    await AsyncStorage.setItem(`tasks_${user.email}`, JSON.stringify(updatedTasks));
  };

  const deleteTask = async (taskId) => {
    const updatedTasks = tasks.filter(t => t.id !== taskId);
    setTasks(updatedTasks);
    await AsyncStorage.setItem(`tasks_${user.email}`, JSON.stringify(updatedTasks));
  };

  const handleLogout = async () => {
    try {
      await AsyncStorage.removeItem('userSession');
      dispatch(logout());
    } catch (e) {
      Alert.alert("Error", "Logout failed");
    }
  };

  const displayedTasks = filterTasks(tasks, searchQuery).filter(t => 
    filterStatus === 'All' ? true : t.status === filterStatus
  );

  if (!user) return null;

  return (
    <View style={styles.container}>
      <Text style={styles.greeting}>Hello, {user.name}!</Text>
      <Text style={styles.date}>{new Date().toDateString()}</Text>

      <CustomInput 
        placeholder="Search tasks..." 
        value={searchQuery}
        onChangeText={setSearchQuery}
      />

      <View style={styles.filterContainer}>
        {['All', 'Pending', 'Completed'].map(status => (
          <TouchableOpacity 
            key={status} 
            onPress={() => setFilterStatus(status)}
            style={[styles.filterBtn, filterStatus === status && styles.activeFilter]}
          >
            <Text style={filterStatus === status ? styles.activeText : styles.filterText}>{status}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={displayedTasks}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={<Text style={styles.empty}>No tasks for today!</Text>}
        renderItem={({ item }) => (
          <View style={styles.taskCard}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.taskTitle, item.status === 'Completed' && styles.strike]}>
                {item.title}
              </Text>
              <Text>{item.time}</Text>
            </View>
            <View style={styles.actionRow}>
              <TouchableOpacity onPress={() => toggleComplete(item.id)}>
                <Text style={{ color: 'green', marginRight: 10 }}>
                  {item.status === 'Completed' ? 'Undo' : 'Done'}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => deleteTask(item.id)}>
                <Text style={{ color: 'red' }}>Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      />

      <View style={styles.footer}>
        <CustomButton title="Add New Task" onPress={() => navigation.navigate('AddTask')} />
        <View style={{ height: 10 }} />
        <CustomButton title="Logout" onPress={handleLogout} color="#FF3B30" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#fff' },
  greeting: { fontSize: 24, fontWeight: 'bold' },
  date: { fontSize: 16, color: '#666', marginBottom: 15 },
  filterContainer: { flexDirection: 'row', justifyContent: 'space-around', marginBottom: 15 },
  filterBtn: { padding: 8, borderRadius: 20, borderWidth: 1, borderColor: '#ddd' },
  activeFilter: { backgroundColor: '#007AFF', borderColor: '#007AFF' },
  filterText: { color: '#666' },
  activeText: { color: '#fff' },
  taskCard: { padding: 15, backgroundColor: '#f9f9f9', borderRadius: 10, marginBottom: 10, flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#eee' },
  taskTitle: { fontSize: 18, fontWeight: '600' },
  strike: { textDecorationLine: 'line-through', color: '#aaa' },
  actionRow: { flexDirection: 'row' },
  empty: { textAlign: 'center', marginTop: 50, color: '#999' },
  footer: { marginTop: 10 }
});
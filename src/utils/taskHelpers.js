import AsyncStorage from '@react-native-async-storage/async-storage';

export const handleDailyReset = async (userEmail) => {
  if (!userEmail) return;

  try {
    const lastDate = await AsyncStorage.getItem(`lastResetDate_${userEmail}`);
    const today = new Date().toDateString();

    if (lastDate && lastDate !== today) {
      await AsyncStorage.removeItem(`tasks_${userEmail}`);
    }
    
    await AsyncStorage.setItem(`lastResetDate_${userEmail}`, today);
  } catch (e) {
    console.error("Reset error:", e);
  }
};

export const filterTasks = (tasks, searchQuery) => {
  if (!searchQuery) return tasks;
  
  const query = searchQuery.toLowerCase();
  return tasks.filter(task => 
    task.title.toLowerCase().includes(query) || 
    (task.description && task.description.toLowerCase().includes(query))
  );
};
import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { Provider, useDispatch, useSelector } from 'react-redux';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { registerRootComponent } from 'expo';

// Internal Imports
import { store } from './src/redux/store';
import { login } from './src/redux/userSlice';
import LoginScreen from './src/screens/LoginScreen';
import RegistrationScreen from './src/screens/RegistrationScreen';
import Dashboard from './src/screens/Dashboard';
import AddTaskScreen from './src/screens/AddTaskScreen';

const Stack = createStackNavigator();

function RootStack() {
  const dispatch = useDispatch();
  const user = useSelector(state => state.user.userInfo);
  const [initializing, setInitializing] = useState(true);

  // LOGIC: Persistent Login [cite: 74, 75]
  useEffect(() => {
    const checkSession = async () => {
      try {
        // Step: Check AsyncStorage for a saved user session [cite: 78]
        const session = await AsyncStorage.getItem('userSession');
        if (session) {
          // Step: Load the session into Redux [cite: 79]
          dispatch(login(JSON.parse(session)));
        }
      } catch (e) {
        console.error("Failed to load session", e);
      } finally {
        setInitializing(false);
      }
    };
    checkSession();
  }, [dispatch]);

  if (initializing) return null; 

  return (
    <Stack.Navigator screenOptions={{ headerShown: true }}>
      {/* Logic: If session exists, Redirect to Dashboard; else Login [cite: 80, 81] */}
      {user ? (
        <>
          <Stack.Screen name="Dashboard" component={Dashboard} />
          <Stack.Screen name="AddTask" component={AddTaskScreen} />
        </>
      ) : (
        <>
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="Register" component={RegistrationScreen} />
        </>
      )}
    </Stack.Navigator>
  );
}

export default function App() {
  return (
    <Provider store={store}>
      <NavigationContainer>
        <RootStack />
      </NavigationContainer>
    </Provider>
  );
}
registerRootComponent(App);
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';

// Import screens from src/pages
import SplashScreen from './src/pages/Splash';
import LoginScreen from './src/pages/Login';
import RegisterScreen from './src/pages/Register';
import DashboardScreen from './src/pages/Dashboard';
import IssuesScreen from './src/pages/Issues';
import PatientDetailScreen from './src/pages/PatientDetail';
import VideoCallScreen from './src/pages/VideoCall';

const Stack = createStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Splash"
        screenOptions={{ headerShown: false }}
      >
        <Stack.Screen name="Splash" component={SplashScreen} />
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Register" component={RegisterScreen} />
        <Stack.Screen name="Dashboard" component={DashboardScreen} />
        <Stack.Screen name="Issues" component={IssuesScreen} />
        <Stack.Screen name="PatientDetail" component={PatientDetailScreen} />
        <Stack.Screen name="VideoCall" component={VideoCallScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

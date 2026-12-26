import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import BottomTabNavigation from './BottomTabNavigation';
import DashboardScreen from '../screens/DashboardScreen';
import LearningPathsScreen from '../screens/LearningPathsScreen';
import LevelSelectionScreen from '../screens/LevelSelectionScreen';
import CodingPlaygroundScreen from '../screens/CodingPlaygroundScreen';
import LevelCompletionScreen from '../screens/LevelCompletionScreen';
import MyProgressScreen from '../screens/MyProgressScreen';
import AchievementsScreen from '../screens/AchievementsScreen';
import ProjectsScreen from '../screens/ProjectsScreen';
import GalleryScreen from '../screens/GalleryScreen';
import StudentProfileScreen from '../screens/StudentProfileScreen';
import SettingsScreen from '../screens/SettingsScreen';
import theme from '../theme/theme';

const Stack = createNativeStackNavigator();

export default function MainStack() {
  return (
    <Stack.Navigator
      initialRouteName="Tabs"
      screenOptions={{
        headerStyle: { backgroundColor: theme.colors.surface },
        headerTintColor: theme.colors.primary,
        headerTitleStyle: { fontWeight: theme.fontWeights.bold },
        headerShadowVisible: false,
      }}
    >
      <Stack.Screen
        name="Tabs"
        component={BottomTabNavigation}
        options={{ headerShown: false }}
      />
      <Stack.Screen name="Dashboard" component={DashboardScreen} />
      <Stack.Screen
        name="LearningPaths"
        component={LearningPathsScreen}
        options={{ title: 'Learning Paths' }}
      />
      <Stack.Screen
        name="LevelSelection"
        component={LevelSelectionScreen}
        options={{ title: 'Level Selection' }}
      />
      <Stack.Screen
        name="CodingPlayground"
        component={CodingPlaygroundScreen}
        options={{ title: 'Coding Playground' }}
      />
      <Stack.Screen
        name="LevelCompletion"
        component={LevelCompletionScreen}
        options={{ title: 'Level Complete!', headerShown: false }}
      />
      <Stack.Screen name="Progress" component={MyProgressScreen} />
      <Stack.Screen name="Achievements" component={AchievementsScreen} />
      <Stack.Screen name="Projects" component={ProjectsScreen} />
      <Stack.Screen name="Gallery" component={GalleryScreen} />
      <Stack.Screen name="Profile" component={StudentProfileScreen} />
      <Stack.Screen name="Settings" component={SettingsScreen} />
    </Stack.Navigator>
  );
}

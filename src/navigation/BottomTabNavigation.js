import React from 'react';
import { Text } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import DashboardScreen from '../screens/DashboardScreen';
import LearningPathsScreen from '../screens/LearningPathsScreen';
import ProjectsScreen from '../screens/ProjectsScreen';
import MyProgressScreen from '../screens/MyProgressScreen';
import StudentProfileScreen from '../screens/StudentProfileScreen';
import theme from '../theme/theme';

const Tab = createBottomTabNavigator();

const TAB_ICONS = {
  Dashboard: '🏠',
  LearningPaths: '🧭',
  Projects: '🧩',
  Progress: '📈',
  Profile: '👤',
};

export default function BottomTabNavigation() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.textMuted,
        tabBarStyle: {
          backgroundColor: theme.colors.surface,
          borderTopColor: theme.colors.border,
          height: 64,
          paddingBottom: 8,
          paddingTop: 6,
        },
        tabBarLabelStyle: {
          fontSize: theme.fontSizes.xs,
          fontWeight: theme.fontWeights.bold,
        },
        tabBarIcon: ({ color }) => (
          <Text style={{ fontSize: 20, color }}>
            {TAB_ICONS[route.name] || '⭐'}
          </Text>
        ),
      })}
    >
      <Tab.Screen
        name="Dashboard"
        component={DashboardScreen}
        options={{ title: 'Home' }}
      />
      <Tab.Screen
        name="LearningPaths"
        component={LearningPathsScreen}
        options={{ title: 'Learn' }}
      />
      <Tab.Screen
        name="Projects"
        component={ProjectsScreen}
        options={{ title: 'Projects' }}
      />
      <Tab.Screen
        name="Progress"
        component={MyProgressScreen}
        options={{ title: 'Progress' }}
      />
      <Tab.Screen
        name="Profile"
        component={StudentProfileScreen}
        options={{ title: 'Profile' }}
      />
    </Tab.Navigator>
  );
}

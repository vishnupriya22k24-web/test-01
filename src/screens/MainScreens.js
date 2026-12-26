import React from 'react';
import { SafeAreaView, StyleSheet, Text, View } from 'react-native';
import AppButton from '../components/AppButton';
import theme from '../theme/theme';

function ScreenShell({ title, subtitle, navigation, nextScreen, nextLabel }) {
  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.card}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.subtitle}>{subtitle}</Text>
          {nextScreen && navigation ? (
            <AppButton
              title={nextLabel || `Go to ${nextScreen}`}
              onPress={() => navigation.navigate(nextScreen)}
              style={styles.button}
            />
          ) : null}
        </View>
      </View>
    </SafeAreaView>
  );
}

export function DashboardScreen({ navigation }) {
  return (
    <ScreenShell
      title="Dashboard"
      subtitle="Welcome to your LittleCoders home! Pick a learning path or jump into the playground."
      navigation={navigation}
      nextScreen="LearningPaths"
      nextLabel="Explore Learning Paths"
    />
  );
}

export function LearningPathsScreen({ navigation }) {
  return (
    <ScreenShell
      title="Learning Paths"
      subtitle="Choose a coding adventure: Loops, Logic, or Robotics."
      navigation={navigation}
      nextScreen="LevelSelection"
      nextLabel="Select a Level"
    />
  );
}

export function LevelSelectionScreen({ navigation }) {
  return (
    <ScreenShell
      title="Level Selection"
      subtitle="Pick a puzzle level to start coding."
      navigation={navigation}
      nextScreen="CodingPlayground"
      nextLabel="Open Coding Playground"
    />
  );
}

export function CodingPlaygroundScreen() {
  return (
    <ScreenShell
      title="Coding Playground"
      subtitle="Snap blocks together and run your code!"
    />
  );
}

export function ProgressScreen() {
  return (
    <ScreenShell
      title="Progress"
      subtitle="Track your completed puzzles and streaks."
    />
  );
}

export function AchievementsScreen() {
  return (
    <ScreenShell
      title="Achievements"
      subtitle="View your earned badges and trophies."
    />
  );
}

export function ProjectsScreen({ navigation }) {
  return (
    <ScreenShell
      title="Projects"
      subtitle="Build and save your own creative coding projects."
      navigation={navigation}
      nextScreen="Gallery"
      nextLabel="View Gallery"
    />
  );
}

export function GalleryScreen() {
  return (
    <ScreenShell
      title="Gallery"
      subtitle="Explore projects shared by other LittleCoders."
    />
  );
}

export function ProfileScreen({ navigation }) {
  return (
    <ScreenShell
      title="Profile"
      subtitle="Manage your coder avatar and stats."
      navigation={navigation}
      nextScreen="Settings"
      nextLabel="Open Settings"
    />
  );
}

export function SettingsScreen() {
  return (
    <ScreenShell
      title="Settings"
      subtitle="Customize sound, notifications, and account preferences."
    />
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: theme.spacing.lg,
  },
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.xl,
    padding: theme.spacing.xl,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: theme.colors.border,
    ...theme.shadows.md,
  },
  title: {
    fontSize: theme.fontSizes.xl,
    fontWeight: theme.fontWeights.extrabold,
    color: theme.colors.primary,
    marginBottom: theme.spacing.sm,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: theme.fontSizes.md,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
  },
  button: {
    marginTop: theme.spacing.lg,
    width: '100%',
  },
});

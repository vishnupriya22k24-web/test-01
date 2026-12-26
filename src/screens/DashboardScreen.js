import React, { useEffect, useState } from 'react';
import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import AppButton from '../components/AppButton';
import RobotIllustration from '../components/RobotIllustration';
import { getUserDataKey, useAuth } from '../context/AuthContext';
import theme from '../theme/theme';

const NAV_CARDS = [
  {
    id: 'start',
    title: 'Start Coding',
    subtitle: 'Open the block playground',
    icon: '💻',
    route: 'CodingPlayground',
    bg: theme.colors.cardPurple,
    border: theme.colors.primaryLight,
  },
  {
    id: 'paths',
    title: 'Learning Paths',
    subtitle: 'Loops, logic & more',
    icon: '🧭',
    route: 'LearningPaths',
    bg: theme.colors.cardBlue,
    border: theme.colors.blueLight,
  },
  {
    id: 'progress',
    title: 'My Progress',
    subtitle: 'See your stats',
    icon: '📈',
    route: 'Progress',
    bg: theme.colors.cardTurquoise,
    border: theme.colors.secondaryLight,
  },
  {
    id: 'achievements',
    title: 'Achievements',
    subtitle: 'Badges & trophies',
    icon: '🏆',
    route: 'Achievements',
    bg: theme.colors.cardYellow,
    border: theme.colors.yellow,
  },
  {
    id: 'projects',
    title: 'My Projects',
    subtitle: 'Your saved creations',
    icon: '🧩',
    route: 'Projects',
    bg: theme.colors.cardOrange,
    border: theme.colors.orangeLight,
  },
  {
    id: 'gallery',
    title: 'Class Gallery',
    subtitle: 'Explore friends’ work',
    icon: '🎨',
    route: 'Gallery',
    bg: theme.colors.cardPurple,
    border: theme.colors.primaryLight,
  },
];

const MOTIVATIONAL_MESSAGES = [
  'You are doing awesome! Ready for today’s puzzle?',
  'Every great coder started with one small block!',
  'Mistakes help your robot learn—keep experimenting!',
];

export default function DashboardScreen({ navigation }) {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    completedLevels: 0,
    totalStars: 0,
    progressPercent: 0,
  });

  useEffect(() => {
    let isMounted = true;

    const loadUserStats = async () => {
      if (!user?.id) return;
      try {
        const raw = await AsyncStorage.getItem(getUserDataKey(user.id));
        if (raw && isMounted) {
          const parsed = JSON.parse(raw);
          setStats({
            completedLevels: parsed.completedLevels ?? 0,
            totalStars: parsed.totalStars ?? 0,
            progressPercent: parsed.progressPercent ?? 0,
          });
        }
      } catch (err) {
        console.warn('Failed to load user stats:', err);
      }
    };

    loadUserStats();
    return () => {
      isMounted = false;
    };
  }, [user?.id]);

  const firstName = user?.name ? user.name.split(' ')[0] : 'Coder';
  const robotMessage =
    MOTIVATIONAL_MESSAGES[stats.completedLevels % MOTIVATIONAL_MESSAGES.length];

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.container}>
          {/* Personalized Header */}
          <View style={styles.headerRow}>
            <View style={styles.greetingBox}>
              <Text style={styles.greeting}>Hi, {firstName}! 👋</Text>
              <Text style={styles.welcomeMsg}>
                Welcome back to LittleCoders
              </Text>
            </View>
            <Pressable
              onPress={() => navigation.navigate('Profile')}
              style={styles.avatarCircle}
              accessibilityRole="button"
              accessibilityLabel="Open Profile"
            >
              <Text style={styles.avatarText}>{user?.avatar || '🤖'}</Text>
            </Pressable>
          </View>

          {/* Friendly Robot Character & Motivational Message */}
          <View style={styles.robotCard}>
            <View style={styles.robotBubble}>
              <Text style={styles.robotLabel}>Byte the Robot says:</Text>
              <Text style={styles.robotMessage}>{robotMessage}</Text>
            </View>
            <RobotIllustration size={0.62} />
          </View>

          {/* Stats & Progress Card */}
          <View style={styles.statsCard}>
            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{stats.completedLevels}</Text>
                <Text style={styles.statLabel}>Levels Done</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statItem}>
                <Text style={styles.statValue}>⭐ {stats.totalStars}</Text>
                <Text style={styles.statLabel}>Total Stars</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{stats.progressPercent}%</Text>
                <Text style={styles.statLabel}>Progress</Text>
              </View>
            </View>

            <View style={styles.progressTrack}>
              <View
                style={[
                  styles.progressFill,
                  { width: `${Math.min(100, Math.max(0, stats.progressPercent))}%` },
                ]}
              />
            </View>

            <AppButton
              title="Continue Learning"
              variant="primary"
              onPress={() => navigation.navigate('LearningPaths')}
              style={styles.continueBtn}
            />
          </View>

          {/* Daily Coding Challenge */}
          <Pressable
            onPress={() => navigation.navigate('CodingPlayground')}
            style={({ pressed }) => [
              styles.challengeCard,
              pressed && styles.cardPressed,
            ]}
          >
            <View style={styles.challengeBadge}>
              <Text style={styles.challengeBadgeText}>DAILY CHALLENGE</Text>
            </View>
            <Text style={styles.challengeTitle}>
              Loop the Robot Around the Maze
            </Text>
            <Text style={styles.challengeSubtitle}>
              Use a Repeat block to reach the star in 4 moves or fewer!
            </Text>
          </Pressable>

          {/* 6 Dashboard Navigation Cards */}
          <Text style={styles.sectionTitle}>Explore</Text>
          <View style={styles.grid}>
            {NAV_CARDS.map((card) => (
              <Pressable
                key={card.id}
                onPress={() => navigation.navigate(card.route)}
                style={({ pressed }) => [
                  styles.navCard,
                  {
                    backgroundColor: card.bg,
                    borderColor: card.border,
                  },
                  pressed && styles.cardPressed,
                ]}
              >
                <Text style={styles.navIcon}>{card.icon}</Text>
                <Text style={styles.navTitle}>{card.title}</Text>
                <Text style={styles.navSubtitle}>{card.subtitle}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  scrollContent: {
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.lg,
  },
  container: {
    width: '100%',
    maxWidth: 520,
    alignSelf: 'center',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.md,
  },
  greetingBox: {
    flex: 1,
    marginRight: theme.spacing.md,
  },
  greeting: {
    fontSize: theme.fontSizes.xxl,
    fontWeight: theme.fontWeights.extrabold,
    color: theme.colors.primary,
  },
  welcomeMsg: {
    fontSize: theme.fontSizes.md,
    color: theme.colors.textSecondary,
    marginTop: 2,
  },
  avatarCircle: {
    width: 56,
    height: 56,
    borderRadius: theme.borderRadius.pill,
    backgroundColor: theme.colors.yellowLight,
    borderWidth: 2,
    borderColor: theme.colors.yellow,
    alignItems: 'center',
    justifyContent: 'center',
    ...theme.shadows.sm,
  },
  avatarText: {
    fontSize: 28,
  },
  robotCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: theme.colors.cardTurquoise,
    borderRadius: theme.borderRadius.xl,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    marginBottom: theme.spacing.md,
    borderWidth: 2,
    borderColor: theme.colors.secondaryLight,
  },
  robotBubble: {
    flex: 1,
    marginRight: theme.spacing.sm,
  },
  robotLabel: {
    fontSize: theme.fontSizes.xs,
    fontWeight: theme.fontWeights.extrabold,
    color: theme.colors.secondaryDark,
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  robotMessage: {
    fontSize: theme.fontSizes.sm,
    fontWeight: theme.fontWeights.semibold,
    color: theme.colors.text,
    lineHeight: 20,
  },
  statsCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.xl,
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.md,
    borderWidth: 2,
    borderColor: theme.colors.border,
    ...theme.shadows.md,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.md,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: theme.fontSizes.lg,
    fontWeight: theme.fontWeights.extrabold,
    color: theme.colors.text,
  },
  statLabel: {
    fontSize: theme.fontSizes.xs,
    color: theme.colors.textMuted,
    fontWeight: theme.fontWeights.semibold,
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    height: 30,
    backgroundColor: theme.colors.border,
  },
  progressTrack: {
    height: 12,
    borderRadius: theme.borderRadius.pill,
    backgroundColor: theme.colors.cardPurple,
    overflow: 'hidden',
    marginBottom: theme.spacing.md,
  },
  progressFill: {
    height: '100%',
    backgroundColor: theme.colors.secondary,
    borderRadius: theme.borderRadius.pill,
  },
  continueBtn: {
    width: '100%',
  },
  challengeCard: {
    backgroundColor: theme.colors.cardYellow,
    borderRadius: theme.borderRadius.xl,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.lg,
    borderWidth: 2,
    borderColor: theme.colors.yellow,
    ...theme.shadows.sm,
  },
  challengeBadge: {
    alignSelf: 'flex-start',
    backgroundColor: theme.colors.orange,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 3,
    borderRadius: theme.borderRadius.pill,
    marginBottom: theme.spacing.xs,
  },
  challengeBadgeText: {
    fontSize: 10,
    fontWeight: theme.fontWeights.extrabold,
    color: theme.colors.textOnPrimary,
    letterSpacing: 0.8,
  },
  challengeTitle: {
    fontSize: theme.fontSizes.md,
    fontWeight: theme.fontWeights.extrabold,
    color: theme.colors.text,
    marginBottom: 4,
  },
  challengeSubtitle: {
    fontSize: theme.fontSizes.sm,
    color: theme.colors.textSecondary,
  },
  sectionTitle: {
    fontSize: theme.fontSizes.lg,
    fontWeight: theme.fontWeights.extrabold,
    color: theme.colors.text,
    marginBottom: theme.spacing.sm,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  navCard: {
    width: '48%',
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.md,
    borderWidth: 2,
    ...theme.shadows.sm,
  },
  cardPressed: {
    opacity: 0.88,
  },
  navIcon: {
    fontSize: 28,
    marginBottom: theme.spacing.xs,
  },
  navTitle: {
    fontSize: theme.fontSizes.md,
    fontWeight: theme.fontWeights.extrabold,
    color: theme.colors.text,
    marginBottom: 2,
  },
  navSubtitle: {
    fontSize: theme.fontSizes.xs,
    color: theme.colors.textSecondary,
  },
});

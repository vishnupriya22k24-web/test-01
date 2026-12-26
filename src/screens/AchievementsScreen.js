import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getUserDataKey, useAuth } from '../context/AuthContext';
import theme from '../theme/theme';

export const BADGES = [
  {
    id: 'first_steps',
    name: 'First Steps',
    icon: '👣',
    description: 'Complete your very first coding puzzle.',
    conditionText: 'Complete 1 level',
    check: (data) => (data.completedLevelIds || []).length >= 1,
  },
  {
    id: 'loop_master',
    name: 'Loop Master',
    icon: '🔁',
    description: 'Master repeated actions in the Loops path.',
    conditionText: 'Complete Level 6',
    check: (data) => (data.completedLevelIds || []).includes('level_6'),
  },
  {
    id: 'decision_maker',
    name: 'Decision Maker',
    icon: '🔀',
    description: 'Use IF/ELSE logic to guide your robot.',
    conditionText: 'Complete Level 11',
    check: (data) => (data.completedLevelIds || []).includes('level_11'),
  },
  {
    id: 'function_creator',
    name: 'Function Creator',
    icon: '📦',
    description: 'Define and call reusable functions.',
    conditionText: 'Complete Level 16',
    check: (data) => (data.completedLevelIds || []).includes('level_16'),
  },
  {
    id: 'puzzle_solver',
    name: 'Puzzle Solver',
    icon: '🧩',
    description: 'Solve 10 different coding puzzles.',
    conditionText: 'Complete 10 levels',
    check: (data) => (data.completedLevelIds || []).length >= 10,
  },
  {
    id: 'coding_champion',
    name: 'Coding Champion',
    icon: '🏆',
    description: 'Complete all 20 LittleCoders levels!',
    conditionText: 'Complete 20 levels',
    check: (data) => (data.completedLevelIds || []).length >= 20,
  },
];

export default function AchievementsScreen() {
  const { user } = useAuth();
  const [earnedIds, setEarnedIds] = useState([]);
  const [newlyUnlocked, setNewlyUnlocked] = useState(null);
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    let isMounted = true;
    const evaluateBadges = async () => {
      if (!user?.id) return;
      try {
        const key = getUserDataKey(user.id);
        const raw = await AsyncStorage.getItem(key);
        const data = raw ? JSON.parse(raw) : {};
        const prevBadges = data.achievements || [];

        const unlocked = BADGES.filter((b) => b.check(data)).map((b) => b.id);
        const fresh = unlocked.find((id) => !prevBadges.includes(id));

        if (fresh) {
          await AsyncStorage.setItem(
            key,
            JSON.stringify({ ...data, achievements: unlocked })
          );
          if (isMounted) {
            setNewlyUnlocked(BADGES.find((b) => b.id === fresh));
            Animated.sequence([
              Animated.spring(pulseAnim, {
                toValue: 1.08,
                useNativeDriver: true,
              }),
              Animated.spring(pulseAnim, {
                toValue: 1,
                useNativeDriver: true,
              }),
            ]).start();
          }
        }
        if (isMounted) setEarnedIds(unlocked);
      } catch (err) {
        console.warn('Failed to evaluate badges:', err);
      }
    };
    evaluateBadges();
    return () => {
      isMounted = false;
    };
  }, [user?.id, pulseAnim]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.container}>
          <Text style={styles.title}>Achievements</Text>
          <Text style={styles.subtitle}>
            Earn badges as you master new coding skills!
          </Text>

          {newlyUnlocked ? (
            <Animated.View
              style={[
                styles.celebrationCard,
                { transform: [{ scale: pulseAnim }] },
              ]}
            >
              <Text style={styles.celebrationText}>
                🎉 New Badge Unlocked: {newlyUnlocked.icon} {newlyUnlocked.name}!
              </Text>
            </Animated.View>
          ) : null}

          <View style={styles.grid}>
            {BADGES.map((badge) => {
              const earned = earnedIds.includes(badge.id);
              return (
                <View
                  key={badge.id}
                  style={[
                    styles.badgeCard,
                    earned ? styles.badgeEarned : styles.badgeLocked,
                  ]}
                >
                  <Text style={styles.badgeIcon}>{badge.icon}</Text>
                  <Text style={styles.badgeName}>{badge.name}</Text>
                  <Text style={styles.badgeDesc}>{badge.description}</Text>
                  <Text style={styles.badgeCond}>
                    {earned ? '✅ Earned' : `🔒 ${badge.conditionText}`}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: theme.colors.background },
  scrollContent: { padding: theme.spacing.lg },
  container: { width: '100%', maxWidth: 520, alignSelf: 'center' },
  title: {
    fontSize: theme.fontSizes.xxl,
    fontWeight: theme.fontWeights.extrabold,
    color: theme.colors.primary,
  },
  subtitle: {
    fontSize: theme.fontSizes.md,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.lg,
  },
  celebrationCard: {
    backgroundColor: theme.colors.cardYellow,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.md,
    borderWidth: 2,
    borderColor: theme.colors.yellow,
    alignItems: 'center',
  },
  celebrationText: {
    fontSize: theme.fontSizes.md,
    fontWeight: theme.fontWeights.extrabold,
    color: theme.colors.textOnYellow,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  badgeCard: {
    width: '48%',
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.md,
    borderWidth: 2,
    alignItems: 'center',
    ...theme.shadows.sm,
  },
  badgeEarned: {
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.yellow,
  },
  badgeLocked: {
    backgroundColor: theme.colors.backgroundSecondary,
    borderColor: theme.colors.border,
    opacity: 0.65,
  },
  badgeIcon: { fontSize: 34, marginBottom: theme.spacing.xs },
  badgeName: {
    fontSize: theme.fontSizes.md,
    fontWeight: theme.fontWeights.extrabold,
    color: theme.colors.text,
    textAlign: 'center',
    marginBottom: 4,
  },
  badgeDesc: {
    fontSize: theme.fontSizes.xs,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    marginBottom: theme.spacing.xs,
  },
  badgeCond: {
    fontSize: theme.fontSizes.xs,
    fontWeight: theme.fontWeights.bold,
    color: theme.colors.primary,
  },
});

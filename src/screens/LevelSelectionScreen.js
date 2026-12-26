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
import { getUserDataKey, useAuth } from '../context/AuthContext';
import { getLevelsByPath, LEARNING_PATHS, LEVELS } from '../data/levels';
import theme from '../theme/theme';

const DIFFICULTY_COLORS = {
  Beginner: theme.colors.success,
  Intermediate: theme.colors.orange,
  Advanced: theme.colors.primary,
};

export default function LevelSelectionScreen({ navigation, route }) {
  const pathId = route?.params?.pathId;
  const { user } = useAuth();
  const [completedIds, setCompletedIds] = useState([]);
  const [starsByLevel, setStarsByLevel] = useState({});

  useEffect(() => {
    let isMounted = true;
    const loadProgress = async () => {
      if (!user?.id) return;
      try {
        const raw = await AsyncStorage.getItem(getUserDataKey(user.id));
        if (raw && isMounted) {
          const parsed = JSON.parse(raw);
          setCompletedIds(parsed.completedLevelIds || []);
          setStarsByLevel(parsed.starsByLevel || {});
        }
      } catch (err) {
        console.warn('Failed to load level progress:', err);
      }
    };
    loadProgress();
    return () => {
      isMounted = false;
    };
  }, [user?.id]);

  const levelsToShow = pathId ? getLevelsByPath(pathId) : LEVELS;
  const activePath = LEARNING_PATHS.find((p) => p.id === pathId);

  const isLevelUnlocked = (level) => {
    if (level.levelNumber === 1) return true;
    const prevLevel = LEVELS.find(
      (l) => l.levelNumber === level.levelNumber - 1
    );
    return prevLevel ? completedIds.includes(prevLevel.id) : true;
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.container}>
          <Text style={styles.title}>
            {activePath ? activePath.title : 'All Levels'}
          </Text>
          <Text style={styles.subtitle}>
            Complete each level to unlock the next challenge!
          </Text>

          {levelsToShow.map((level) => {
            const unlocked = isLevelUnlocked(level);
            const completed = completedIds.includes(level.id);
            const stars = starsByLevel[level.id] || 0;
            const diffColor =
              DIFFICULTY_COLORS[level.difficulty] || theme.colors.primary;

            return (
              <Pressable
                key={level.id}
                disabled={!unlocked}
                onPress={() =>
                  navigation.navigate('CodingPlayground', { levelId: level.id })
                }
                style={({ pressed }) => [
                  styles.levelCard,
                  !unlocked && styles.levelCardLocked,
                  completed && styles.levelCardCompleted,
                  pressed && unlocked && styles.pressed,
                ]}
              >
                <View
                  style={[
                    styles.numberBadge,
                    {
                      backgroundColor: unlocked
                        ? theme.colors.primary
                        : theme.colors.textMuted,
                    },
                  ]}
                >
                  <Text style={styles.numberText}>{level.levelNumber}</Text>
                </View>

                <View style={styles.infoBox}>
                  <View style={styles.topRow}>
                    <Text style={styles.levelName}>{level.title}</Text>
                    <Text style={styles.lockIcon}>
                      {!unlocked ? '🔒' : completed ? '✅' : '🔓'}
                    </Text>
                  </View>

                  <View style={styles.metaRow}>
                    <View
                      style={[
                        styles.diffBadge,
                        { backgroundColor: diffColor },
                      ]}
                    >
                      <Text style={styles.diffText}>{level.difficulty}</Text>
                    </View>

                    <Text style={styles.starsText}>
                      {'⭐'.repeat(stars)}
                      {'☆'.repeat(Math.max(0, 3 - stars))}
                    </Text>

                    <Text style={styles.statusText}>
                      {completed
                        ? 'Completed'
                        : unlocked
                        ? 'Unlocked'
                        : 'Locked'}
                    </Text>
                  </View>
                </View>
              </Pressable>
            );
          })}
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
  title: {
    fontSize: theme.fontSizes.xxl,
    fontWeight: theme.fontWeights.extrabold,
    color: theme.colors.primary,
    marginBottom: theme.spacing.xs,
  },
  subtitle: {
    fontSize: theme.fontSizes.md,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.lg,
  },
  levelCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.md,
    borderWidth: 2,
    borderColor: theme.colors.border,
    ...theme.shadows.sm,
  },
  levelCardLocked: {
    opacity: 0.6,
    backgroundColor: theme.colors.backgroundSecondary,
  },
  levelCardCompleted: {
    borderColor: theme.colors.success,
    backgroundColor: theme.colors.successLight,
  },
  pressed: {
    opacity: 0.88,
  },
  numberBadge: {
    width: 46,
    height: 46,
    borderRadius: theme.borderRadius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: theme.spacing.md,
  },
  numberText: {
    color: theme.colors.textOnPrimary,
    fontSize: theme.fontSizes.lg,
    fontWeight: theme.fontWeights.extrabold,
  },
  infoBox: {
    flex: 1,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  levelName: {
    fontSize: theme.fontSizes.md,
    fontWeight: theme.fontWeights.extrabold,
    color: theme.colors.text,
  },
  lockIcon: {
    fontSize: theme.fontSizes.md,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  diffBadge: {
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 2,
    borderRadius: theme.borderRadius.pill,
  },
  diffText: {
    color: theme.colors.textOnPrimary,
    fontSize: theme.fontSizes.xs,
    fontWeight: theme.fontWeights.bold,
  },
  starsText: {
    fontSize: theme.fontSizes.sm,
    color: theme.colors.orange,
  },
  statusText: {
    fontSize: theme.fontSizes.xs,
    fontWeight: theme.fontWeights.bold,
    color: theme.colors.textSecondary,
    marginLeft: 'auto',
  },
});

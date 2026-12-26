import React, { useEffect, useState } from 'react';
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import AppButton from '../components/AppButton';
import { getUserDataKey, useAuth } from '../context/AuthContext';
import { getLevelsByPath, LEARNING_PATHS } from '../data/levels';
import theme from '../theme/theme';

export default function LearningPathsScreen({ navigation }) {
  const { user } = useAuth();
  const [completedIds, setCompletedIds] = useState([]);

  useEffect(() => {
    let isMounted = true;
    const loadProgress = async () => {
      if (!user?.id) return;
      try {
        const raw = await AsyncStorage.getItem(getUserDataKey(user.id));
        if (raw && isMounted) {
          const parsed = JSON.parse(raw);
          setCompletedIds(parsed.completedLevelIds || []);
        }
      } catch (err) {
        console.warn('Failed to load path progress:', err);
      }
    };
    loadProgress();
    return () => {
      isMounted = false;
    };
  }, [user?.id]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.container}>
          <Text style={styles.title}>Learning Paths</Text>
          <Text style={styles.subtitle}>
            Choose a path and master coding step by step!
          </Text>

          {LEARNING_PATHS.map((path) => {
            const pathLevels = getLevelsByPath(path.id);
            const totalLevels = pathLevels.length;
            const doneCount = pathLevels.filter((lvl) =>
              completedIds.includes(lvl.id)
            ).length;
            const percent =
              totalLevels > 0 ? Math.round((doneCount / totalLevels) * 100) : 0;

            return (
              <View
                key={path.id}
                style={[
                  styles.card,
                  { backgroundColor: path.cardBg, borderColor: path.color },
                ]}
              >
                <View style={styles.cardHeader}>
                  <View
                    style={[styles.iconBox, { backgroundColor: path.color }]}
                  >
                    <Text style={styles.iconText}>{path.illustration}</Text>
                  </View>
                  <View style={styles.headerText}>
                    <Text style={styles.cardTitle}>{path.title}</Text>
                    <View style={styles.metaRow}>
                      <View
                        style={[
                          styles.badge,
                          { backgroundColor: theme.colors.surface },
                        ]}
                      >
                        <Text style={[styles.badgeText, { color: path.color }]}>
                          {path.difficulty}
                        </Text>
                      </View>
                      <Text style={styles.levelCount}>
                        {totalLevels} Levels
                      </Text>
                    </View>
                  </View>
                </View>

                <Text style={styles.description}>{path.description}</Text>

                <View style={styles.conceptsRow}>
                  {path.concepts.map((concept) => (
                    <View key={concept} style={styles.conceptPill}>
                      <Text style={styles.conceptText}>{concept}</Text>
                    </View>
                  ))}
                </View>

                <View style={styles.progressHeader}>
                  <Text style={styles.progressLabel}>Completion</Text>
                  <Text style={styles.progressPercent}>{percent}%</Text>
                </View>
                <View style={styles.progressTrack}>
                  <View
                    style={[
                      styles.progressFill,
                      { width: `${percent}%`, backgroundColor: path.color },
                    ]}
                  />
                </View>

                <AppButton
                  title="Start Learning"
                  onPress={() =>
                    navigation.navigate('LevelSelection', { pathId: path.id })
                  }
                  style={styles.startButton}
                />
              </View>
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
  card: {
    borderRadius: theme.borderRadius.xl,
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.lg,
    borderWidth: 2,
    ...theme.shadows.md,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
  },
  iconBox: {
    width: 56,
    height: 56,
    borderRadius: theme.borderRadius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: theme.spacing.md,
  },
  iconText: {
    fontSize: 28,
  },
  headerText: {
    flex: 1,
  },
  cardTitle: {
    fontSize: theme.fontSizes.xl,
    fontWeight: theme.fontWeights.extrabold,
    color: theme.colors.text,
    marginBottom: 4,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  badge: {
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 2,
    borderRadius: theme.borderRadius.pill,
  },
  badgeText: {
    fontSize: theme.fontSizes.xs,
    fontWeight: theme.fontWeights.extrabold,
  },
  levelCount: {
    fontSize: theme.fontSizes.xs,
    fontWeight: theme.fontWeights.bold,
    color: theme.colors.textSecondary,
  },
  description: {
    fontSize: theme.fontSizes.sm,
    color: theme.colors.textSecondary,
    lineHeight: 20,
    marginBottom: theme.spacing.sm,
  },
  conceptsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.xs,
    marginBottom: theme.spacing.md,
  },
  conceptPill: {
    backgroundColor: theme.colors.surface,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 4,
    borderRadius: theme.borderRadius.pill,
  },
  conceptText: {
    fontSize: theme.fontSizes.xs,
    fontWeight: theme.fontWeights.semibold,
    color: theme.colors.text,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  progressLabel: {
    fontSize: theme.fontSizes.xs,
    fontWeight: theme.fontWeights.bold,
    color: theme.colors.textSecondary,
  },
  progressPercent: {
    fontSize: theme.fontSizes.xs,
    fontWeight: theme.fontWeights.extrabold,
    color: theme.colors.text,
  },
  progressTrack: {
    height: 10,
    borderRadius: theme.borderRadius.pill,
    backgroundColor: theme.colors.surface,
    overflow: 'hidden',
    marginBottom: theme.spacing.md,
  },
  progressFill: {
    height: '100%',
    borderRadius: theme.borderRadius.pill,
  },
  startButton: {
    width: '100%',
  },
});

import React, { useEffect, useState } from 'react';
import {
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

export default function MyProgressScreen() {
  const { user } = useAuth();
  const [data, setData] = useState({
    completedLevelIds: [],
    starsByLevel: {},
    completedLevels: 0,
    totalStars: 0,
    progressPercent: 0,
  });

  useEffect(() => {
    let isMounted = true;
    const load = async () => {
      if (!user?.id) return;
      try {
        const raw = await AsyncStorage.getItem(getUserDataKey(user.id));
        if (raw && isMounted) {
          setData(JSON.parse(raw));
        }
      } catch (err) {
        console.warn('Failed to load progress:', err);
      }
    };
    load();
    return () => {
      isMounted = false;
    };
  }, [user?.id]);

  const completedIds = data.completedLevelIds || [];
  const completedLevelsList = LEVELS.filter((l) => completedIds.includes(l.id));
  const conceptsLearned = Array.from(
    new Set(completedLevelsList.map((l) => l.learningConcept))
  );
  const threeStarCount = Object.values(data.starsByLevel || {}).filter(
    (s) => s === 3
  ).length;

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.container}>
          <Text style={styles.title}>My Progress</Text>
          <Text style={styles.subtitle}>
            Track your coding journey and achievements!
          </Text>

          {/* Summary Stats */}
          <View style={styles.summaryCard}>
            <View style={styles.statRow}>
              <View style={styles.statBox}>
                <Text style={styles.statValue}>{data.completedLevels || 0}</Text>
                <Text style={styles.statLabel}>Levels Done</Text>
              </View>
              <View style={styles.statBox}>
                <Text style={styles.statValue}>⭐ {data.totalStars || 0}</Text>
                <Text style={styles.statLabel}>Total Stars</Text>
              </View>
              <View style={styles.statBox}>
                <Text style={styles.statValue}>{data.progressPercent || 0}%</Text>
                <Text style={styles.statLabel}>Overall</Text>
              </View>
            </View>
            <View style={styles.progressTrack}>
              <View
                style={[
                  styles.progressFill,
                  { width: `${data.progressPercent || 0}%` },
                ]}
              />
            </View>
          </View>

          {/* Learning Path Progress */}
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Learning Path Progress</Text>
            {LEARNING_PATHS.map((path) => {
              const pathLevels = getLevelsByPath(path.id);
              const done = pathLevels.filter((l) =>
                completedIds.includes(l.id)
              ).length;
              const pct =
                pathLevels.length > 0
                  ? Math.round((done / pathLevels.length) * 100)
                  : 0;
              return (
                <View key={path.id} style={styles.pathRow}>
                  <View style={styles.pathHeader}>
                    <Text style={styles.pathName}>
                      {path.illustration} {path.title}
                    </Text>
                    <Text style={styles.pathPct}>
                      {done}/{pathLevels.length} ({pct}%)
                    </Text>
                  </View>
                  <View style={styles.smallTrack}>
                    <View
                      style={[
                        styles.smallFill,
                        { width: `${pct}%`, backgroundColor: path.color },
                      ]}
                    />
                  </View>
                </View>
              );
            })}
          </View>

          {/* Best Performance & Concepts */}
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Best Performance</Text>
            <Text style={styles.infoText}>
              🌟 3-Star Solutions: {threeStarCount} level(s)
            </Text>
            <Text style={[styles.sectionTitle, { marginTop: theme.spacing.md }]}>
              Concepts Learned
            </Text>
            {conceptsLearned.length === 0 ? (
              <Text style={styles.emptyText}>
                Complete a level to unlock your first coding concept!
              </Text>
            ) : (
              <View style={styles.pillRow}>
                {conceptsLearned.map((c) => (
                  <View key={c} style={styles.pill}>
                    <Text style={styles.pillText}>{c}</Text>
                  </View>
                ))}
              </View>
            )}
          </View>

          {/* Recent Activities */}
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Recent Activities</Text>
            {completedLevelsList.length === 0 ? (
              <Text style={styles.emptyText}>
                No completed levels yet. Jump into the playground!
              </Text>
            ) : (
              completedLevelsList
                .slice(-5)
                .reverse()
                .map((lvl) => (
                  <View key={lvl.id} style={styles.activityRow}>
                    <Text style={styles.activityTitle}>
                      ✅ Level {lvl.levelNumber}: {lvl.title}
                    </Text>
                    <Text style={styles.activityStars}>
                      {'⭐'.repeat(data.starsByLevel?.[lvl.id] || 1)}
                    </Text>
                  </View>
                ))
            )}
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
  summaryCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.xl,
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.md,
    borderWidth: 2,
    borderColor: theme.colors.border,
    ...theme.shadows.md,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: theme.spacing.md,
  },
  statBox: { alignItems: 'center' },
  statValue: {
    fontSize: theme.fontSizes.xl,
    fontWeight: theme.fontWeights.extrabold,
    color: theme.colors.text,
  },
  statLabel: {
    fontSize: theme.fontSizes.xs,
    color: theme.colors.textMuted,
    fontWeight: theme.fontWeights.bold,
  },
  progressTrack: {
    height: 12,
    borderRadius: theme.borderRadius.pill,
    backgroundColor: theme.colors.cardPurple,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: theme.colors.secondary,
    borderRadius: theme.borderRadius.pill,
  },
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.md,
    borderWidth: 2,
    borderColor: theme.colors.border,
  },
  sectionTitle: {
    fontSize: theme.fontSizes.md,
    fontWeight: theme.fontWeights.extrabold,
    color: theme.colors.text,
    marginBottom: theme.spacing.sm,
  },
  pathRow: { marginBottom: theme.spacing.sm },
  pathHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  pathName: {
    fontSize: theme.fontSizes.sm,
    fontWeight: theme.fontWeights.bold,
    color: theme.colors.text,
  },
  pathPct: {
    fontSize: theme.fontSizes.xs,
    fontWeight: theme.fontWeights.bold,
    color: theme.colors.textSecondary,
  },
  smallTrack: {
    height: 8,
    borderRadius: theme.borderRadius.pill,
    backgroundColor: theme.colors.backgroundSecondary,
    overflow: 'hidden',
  },
  smallFill: { height: '100%', borderRadius: theme.borderRadius.pill },
  infoText: {
    fontSize: theme.fontSizes.sm,
    fontWeight: theme.fontWeights.semibold,
    color: theme.colors.text,
  },
  emptyText: {
    fontSize: theme.fontSizes.sm,
    color: theme.colors.textMuted,
    fontStyle: 'italic',
  },
  pillRow: { flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.xs },
  pill: {
    backgroundColor: theme.colors.cardBlue,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 4,
    borderRadius: theme.borderRadius.pill,
  },
  pillText: {
    fontSize: theme.fontSizes.xs,
    fontWeight: theme.fontWeights.bold,
    color: theme.colors.primary,
  },
  activityRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  activityTitle: {
    fontSize: theme.fontSizes.sm,
    color: theme.colors.text,
    fontWeight: theme.fontWeights.semibold,
  },
  activityStars: { fontSize: theme.fontSizes.sm },
});

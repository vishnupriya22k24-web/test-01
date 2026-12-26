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
import theme from '../theme/theme';

export default function StudentProfileScreen({ navigation }) {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalStars: 0,
    completedLevels: 0,
    achievements: [],
  });

  useEffect(() => {
    let isMounted = true;
    const load = async () => {
      if (!user?.id) return;
      try {
        const raw = await AsyncStorage.getItem(getUserDataKey(user.id));
        if (raw && isMounted) {
          const parsed = JSON.parse(raw);
          setStats({
            totalStars: parsed.totalStars || 0,
            completedLevels: parsed.completedLevels || 0,
            achievements: parsed.achievements || [],
          });
        }
      } catch (err) {
        console.warn('Failed to load profile stats:', err);
      }
    };
    load();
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
          <View style={styles.profileCard}>
            <View style={styles.avatarCircle}>
              <Text style={styles.avatar}>{user?.avatar || '🤖'}</Text>
            </View>
            <Text style={styles.name}>{user?.name || 'Little Coder'}</Text>
            <Text style={styles.username}>@{user?.username || 'coder'}</Text>
            <View style={styles.ageBadge}>
              <Text style={styles.ageText}>Age {user?.age || '—'}</Text>
            </View>
          </View>

          <View style={styles.statsCard}>
            <View style={styles.statBox}>
              <Text style={styles.statValue}>⭐ {stats.totalStars}</Text>
              <Text style={styles.statLabel}>Total Stars</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statValue}>{stats.completedLevels}</Text>
              <Text style={styles.statLabel}>Levels Done</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statValue}>
                🏆 {stats.achievements.length}
              </Text>
              <Text style={styles.statLabel}>Badges</Text>
            </View>
          </View>

          <AppButton
            title="Open Settings"
            variant="outline"
            onPress={() => navigation.navigate('Settings')}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: theme.colors.background },
  scrollContent: { padding: theme.spacing.lg },
  container: { width: '100%', maxWidth: 480, alignSelf: 'center' },
  profileCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.xl,
    padding: theme.spacing.xl,
    alignItems: 'center',
    marginBottom: theme.spacing.md,
    borderWidth: 2,
    borderColor: theme.colors.border,
    ...theme.shadows.md,
  },
  avatarCircle: {
    width: 84,
    height: 84,
    borderRadius: theme.borderRadius.pill,
    backgroundColor: theme.colors.yellowLight,
    borderWidth: 3,
    borderColor: theme.colors.yellow,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: theme.spacing.sm,
  },
  avatar: { fontSize: 42 },
  name: {
    fontSize: theme.fontSizes.xl,
    fontWeight: theme.fontWeights.extrabold,
    color: theme.colors.text,
  },
  username: {
    fontSize: theme.fontSizes.md,
    color: theme.colors.secondaryDark,
    fontWeight: theme.fontWeights.bold,
    marginBottom: theme.spacing.sm,
  },
  ageBadge: {
    backgroundColor: theme.colors.cardPurple,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: 4,
    borderRadius: theme.borderRadius.pill,
  },
  ageText: {
    fontSize: theme.fontSizes.xs,
    fontWeight: theme.fontWeights.extrabold,
    color: theme.colors.primary,
  },
  statsCard: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.lg,
    borderWidth: 2,
    borderColor: theme.colors.border,
  },
  statBox: { alignItems: 'center' },
  statValue: {
    fontSize: theme.fontSizes.lg,
    fontWeight: theme.fontWeights.extrabold,
    color: theme.colors.text,
  },
  statLabel: {
    fontSize: theme.fontSizes.xs,
    color: theme.colors.textMuted,
    fontWeight: theme.fontWeights.bold,
  },
});

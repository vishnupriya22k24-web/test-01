import React, { useEffect, useRef } from 'react';
import {
  Animated,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import AppButton from '../components/AppButton';
import { getLevelById, LEVELS } from '../data/levels';
import theme from '../theme/theme';

export default function LevelCompletionScreen({ navigation, route }) {
  const {
    levelId = 'level_1',
    starsEarned = 3,
    blocksUsed = 0,
  } = route?.params || {};

  const level = getLevelById(levelId);
  const nextLevel = LEVELS.find(
    (l) => l.levelNumber === level.levelNumber + 1
  );

  const scaleAnim = useRef(new Animated.Value(0.6)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 1,
        speed: 12,
        bounciness: 10,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 1,
        duration: 450,
        useNativeDriver: true,
      }),
    ]).start();
  }, [scaleAnim, opacityAnim]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <Animated.View
          style={[
            styles.card,
            {
              opacity: opacityAnim,
              transform: [{ scale: scaleAnim }],
            },
          ]}
        >
          <Text style={styles.trophy}>🎉 🏆 🎉</Text>
          <Text style={styles.title}>Congratulations!</Text>
          <Text style={styles.subtitle}>
            You completed Level {level.levelNumber}: {level.title}
          </Text>

          <View style={styles.starsRow}>
            {[1, 2, 3].map((star) => (
              <Text
                key={star}
                style={[
                  styles.starIcon,
                  star <= starsEarned ? styles.starEarned : styles.starEmpty,
                ]}
              >
                ⭐
              </Text>
            ))}
          </View>

          <View style={styles.statsBox}>
            <View style={styles.statRow}>
              <Text style={styles.statLabel}>Blocks Used:</Text>
              <Text style={styles.statValue}>{blocksUsed}</Text>
            </View>
            <View style={styles.statRow}>
              <Text style={styles.statLabel}>Concept Learned:</Text>
              <Text style={styles.statValue}>{level.learningConcept}</Text>
            </View>
          </View>

          {nextLevel ? (
            <AppButton
              title={`Next Level (${nextLevel.title})`}
              variant="secondary"
              onPress={() =>
                navigation.replace('CodingPlayground', {
                  levelId: nextLevel.id,
                })
              }
              style={styles.button}
            />
          ) : null}

          <AppButton
            title="Try Again"
            variant="outline"
            onPress={() =>
              navigation.replace('CodingPlayground', { levelId: level.id })
            }
            style={styles.button}
          />

          <AppButton
            title="Back to Dashboard"
            variant="ghost"
            onPress={() => navigation.navigate('Tabs', { screen: 'Dashboard' })}
            style={styles.button}
          />
        </Animated.View>
      </View>
    </SafeAreaView>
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
    width: '100%',
    maxWidth: 460,
    alignSelf: 'center',
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.xl,
    padding: theme.spacing.xl,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: theme.colors.yellow,
    ...theme.shadows.lg,
  },
  trophy: {
    fontSize: 40,
    marginBottom: theme.spacing.sm,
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
    textAlign: 'center',
    marginBottom: theme.spacing.md,
  },
  starsRow: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.lg,
  },
  starIcon: {
    fontSize: 38,
  },
  starEarned: {
    opacity: 1,
  },
  starEmpty: {
    opacity: 0.25,
  },
  statsBox: {
    width: '100%',
    backgroundColor: theme.colors.cardBlue,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.lg,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: theme.fontSizes.sm,
    fontWeight: theme.fontWeights.bold,
    color: theme.colors.textSecondary,
  },
  statValue: {
    fontSize: theme.fontSizes.sm,
    fontWeight: theme.fontWeights.extrabold,
    color: theme.colors.text,
  },
  button: {
    width: '100%',
    marginBottom: theme.spacing.sm,
  },
});

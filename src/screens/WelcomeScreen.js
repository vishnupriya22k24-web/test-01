import React, { useEffect, useRef } from 'react';
import {
  Animated,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import AppButton from '../components/AppButton';
import RobotIllustration from '../components/RobotIllustration';
import theme from '../theme/theme';

export default function WelcomeScreen({ navigation, onGetStarted, onLogin }) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(24)).current;

  const handleGetStarted = () => {
    if (onGetStarted) {
      onGetStarted();
    } else if (navigation) {
      navigation.navigate('Register');
    }
  };

  const handleLogin = () => {
    if (onLogin) {
      onLogin();
    } else if (navigation) {
      navigation.navigate('Login');
    }
  };

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        speed: 14,
        bounciness: 6,
        useNativeDriver: true,
      }),
    ]).start();
  }, [fadeAnim, slideAnim]);

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Decorative pastel background blobs */}
      <View style={[styles.blob, styles.blobPurple]} />
      <View style={[styles.blob, styles.blobTurquoise]} />
      <View style={[styles.blob, styles.blobYellow]} />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View
          style={[
            styles.container,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          {/* App Badge & Title */}
          <View style={styles.badge}>
            <Text style={styles.badgeText}>AGES 8–14</Text>
          </View>
          <Text style={styles.title}>LittleCoders</Text>
          <Text style={styles.tagline}>Learn Coding Through Play!</Text>

          {/* Hero Card with Robot Illustration */}
          <View style={styles.heroCard}>
            <RobotIllustration size={1.05} />
            <View style={styles.blockRow}>
              <View style={[styles.codePill, { backgroundColor: theme.colors.blockMotion }]}>
                <Text style={styles.codePillText}>Move</Text>
              </View>
              <View style={[styles.codePill, { backgroundColor: theme.colors.blockControl }]}>
                <Text style={styles.codePillText}>Loop</Text>
              </View>
              <View style={[styles.codePill, { backgroundColor: theme.colors.blockLogic }]}>
                <Text style={styles.codePillText}>Logic</Text>
              </View>
            </View>
          </View>

          {/* Introduction Card */}
          <View style={styles.introCard}>
            <Text style={styles.introTitle}>Solve Fun Coding Puzzles</Text>
            <Text style={styles.introText}>
              Snap colourful code blocks together, guide your robot friend through
              exciting levels, and build real programming skills step by step!
            </Text>
          </View>

          {/* Action Buttons */}
          <View style={styles.buttonGroup}>
            <AppButton
              title="Get Started"
              variant="primary"
              onPress={handleGetStarted}
              style={styles.primaryBtn}
            />
            <AppButton
              title="Login"
              variant="outline"
              onPress={handleLogin}
            />
          </View>
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  blob: {
    position: 'absolute',
    borderRadius: theme.borderRadius.pill,
    opacity: 0.45,
  },
  blobPurple: {
    width: 220,
    height: 220,
    backgroundColor: theme.colors.primaryLight,
    top: -60,
    right: -60,
  },
  blobTurquoise: {
    width: 180,
    height: 180,
    backgroundColor: theme.colors.secondaryLight,
    bottom: 80,
    left: -70,
  },
  blobYellow: {
    width: 140,
    height: 140,
    backgroundColor: theme.colors.yellowLight,
    top: 180,
    left: -40,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.xl,
  },
  container: {
    width: '100%',
    maxWidth: 460,
    alignSelf: 'center',
    alignItems: 'center',
  },
  badge: {
    backgroundColor: theme.colors.yellow,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.pill,
    marginBottom: theme.spacing.sm,
  },
  badgeText: {
    fontSize: theme.fontSizes.xs,
    fontWeight: theme.fontWeights.extrabold,
    color: theme.colors.textOnYellow,
    letterSpacing: 1,
  },
  title: {
    fontSize: theme.fontSizes.hero,
    fontWeight: theme.fontWeights.extrabold,
    color: theme.colors.primary,
    textAlign: 'center',
  },
  tagline: {
    fontSize: theme.fontSizes.lg,
    fontWeight: theme.fontWeights.bold,
    color: theme.colors.secondaryDark,
    textAlign: 'center',
    marginTop: theme.spacing.xs,
    marginBottom: theme.spacing.lg,
  },
  heroCard: {
    width: '100%',
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.xl,
    paddingVertical: theme.spacing.lg,
    paddingHorizontal: theme.spacing.md,
    alignItems: 'center',
    marginBottom: theme.spacing.md,
    borderWidth: 2,
    borderColor: theme.colors.border,
    ...theme.shadows.lg,
  },
  blockRow: {
    flexDirection: 'row',
    marginTop: theme.spacing.md,
    gap: theme.spacing.sm,
  },
  codePill: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.pill,
  },
  codePillText: {
    color: theme.colors.textOnPrimary,
    fontSize: theme.fontSizes.xs,
    fontWeight: theme.fontWeights.bold,
  },
  introCard: {
    width: '100%',
    backgroundColor: theme.colors.cardBlue,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.lg,
    borderWidth: 1.5,
    borderColor: theme.colors.blueLight,
  },
  introTitle: {
    fontSize: theme.fontSizes.md,
    fontWeight: theme.fontWeights.bold,
    color: theme.colors.text,
    textAlign: 'center',
    marginBottom: theme.spacing.xs,
  },
  introText: {
    fontSize: theme.fontSizes.sm,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    lineHeight: 21,
  },
  buttonGroup: {
    width: '100%',
  },
  primaryBtn: {
    marginBottom: theme.spacing.md,
  },
});

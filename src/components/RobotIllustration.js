import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import theme from '../theme/theme';

/**
 * Playful, colourful robot illustration built with themed shapes
 * and a gentle floating animation.
 */
export default function RobotIllustration({ size = 1 }) {
  const floatAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, {
          toValue: -8,
          duration: 1400,
          useNativeDriver: true,
        }),
        Animated.timing(floatAnim, {
          toValue: 0,
          duration: 1400,
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [floatAnim]);

  return (
    <Animated.View
      style={[
        styles.wrapper,
        {
          transform: [{ translateY: floatAnim }, { scale: size }],
        },
      ]}
    >
      {/* Antenna */}
      <View style={styles.antennaBulb} />
      <View style={styles.antennaStem} />

      {/* Head */}
      <View style={styles.headRow}>
        <View style={[styles.ear, styles.earLeft]} />
        <View style={styles.head}>
          <View style={styles.visor}>
            <View style={styles.eye} />
            <View style={styles.eye} />
          </View>
          <View style={styles.smile} />
        </View>
        <View style={[styles.ear, styles.earRight]} />
      </View>

      {/* Body */}
      <View style={styles.bodyRow}>
        <View style={[styles.arm, styles.armLeft]} />
        <View style={styles.torso}>
          <View style={styles.chestPanel}>
            <View style={[styles.codeDot, { backgroundColor: theme.colors.yellow }]} />
            <View style={[styles.codeDot, { backgroundColor: theme.colors.secondary }]} />
            <View style={[styles.codeDot, { backgroundColor: theme.colors.orange }]} />
          </View>
        </View>
        <View style={[styles.arm, styles.armRight]} />
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: theme.spacing.sm,
  },
  antennaBulb: {
    width: 16,
    height: 16,
    borderRadius: theme.borderRadius.pill,
    backgroundColor: theme.colors.yellow,
    borderWidth: 2,
    borderColor: theme.colors.orange,
  },
  antennaStem: {
    width: 5,
    height: 14,
    backgroundColor: theme.colors.primary,
  },
  headRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ear: {
    width: 12,
    height: 28,
    backgroundColor: theme.colors.orange,
    borderRadius: theme.borderRadius.sm,
  },
  earLeft: {
    marginRight: -4,
  },
  earRight: {
    marginLeft: -4,
  },
  head: {
    width: 108,
    height: 78,
    backgroundColor: theme.colors.primary,
    borderRadius: theme.borderRadius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: theme.spacing.sm,
    ...theme.shadows.md,
  },
  visor: {
    width: 82,
    height: 36,
    backgroundColor: theme.colors.text,
    borderRadius: theme.borderRadius.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-evenly',
  },
  eye: {
    width: 14,
    height: 14,
    borderRadius: theme.borderRadius.pill,
    backgroundColor: theme.colors.secondary,
  },
  smile: {
    width: 28,
    height: 6,
    borderRadius: theme.borderRadius.pill,
    backgroundColor: theme.colors.yellow,
    marginTop: theme.spacing.xs,
  },
  bodyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
  },
  arm: {
    width: 16,
    height: 46,
    backgroundColor: theme.colors.blue,
    borderRadius: theme.borderRadius.pill,
  },
  armLeft: {
    marginRight: 6,
    transform: [{ rotate: '10deg' }],
  },
  armRight: {
    marginLeft: 6,
    transform: [{ rotate: '-10deg' }],
  },
  torso: {
    width: 86,
    height: 64,
    backgroundColor: theme.colors.secondary,
    borderRadius: theme.borderRadius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    ...theme.shadows.md,
  },
  chestPanel: {
    width: 58,
    height: 30,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-evenly',
  },
  codeDot: {
    width: 10,
    height: 10,
    borderRadius: theme.borderRadius.pill,
  },
});

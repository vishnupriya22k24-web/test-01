import React, { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import AppButton from '../components/AppButton';
import DragDropWorkspace from '../components/DragDropWorkspace';
import { getUserDataKey, useAuth } from '../context/AuthContext';
import { getLevelById } from '../data/levels';
import { executeProgram } from '../engine/blockExecutor';
import { validatePuzzleResult } from '../engine/puzzleValidator';
import theme from '../theme/theme';

const DIR_ARROWS = {
  UP: '⬆️',
  RIGHT: '➡️',
  DOWN: '⬇️',
  LEFT: '⬅️',
};

export default function CodingPlaygroundScreen({ navigation, route }) {
  const levelId = route?.params?.levelId || 'level_1';
  const level = getLevelById(levelId);
  const { user } = useAuth();

  const [workspaceBlocks, setWorkspaceBlocks] = useState([]);
  const [robotPos, setRobotPos] = useState(level.start);
  const [collectedStars, setCollectedStars] = useState([]);
  const [statusMessage, setStatusMessage] = useState(level.description);
  const [robotTip, setRobotTip] = useState(
    'Drag blocks into the workspace and press RUN or STEP!'
  );
  const [isRunning, setIsRunning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const [activeBlockIndex, setActiveBlockIndex] = useState(-1);
  const [showHint, setShowHint] = useState(false);
  const [showExample, setShowExample] = useState(false);

  const executionRef = useRef(null);
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const saveLevelCompletion = async (starsEarned) => {
    if (!user?.id) return;
    try {
      const key = getUserDataKey(user.id);
      const raw = await AsyncStorage.getItem(key);
      const data = raw
        ? JSON.parse(raw)
        : { completedLevelIds: [], starsByLevel: {} };

      const completedSet = new Set(data.completedLevelIds || []);
      completedSet.add(level.id);

      const prevStars = data.starsByLevel?.[level.id] || 0;
      const bestStars = Math.max(prevStars, starsEarned);
      const starsByLevel = { ...(data.starsByLevel || {}), [level.id]: bestStars };

      const totalStars = Object.values(starsByLevel).reduce(
        (sum, s) => sum + s,
        0
      );
      const completedLevels = completedSet.size;
      const progressPercent = Math.round((completedLevels / 20) * 100);

      await AsyncStorage.setItem(
        key,
        JSON.stringify({
          ...data,
          completedLevelIds: Array.from(completedSet),
          starsByLevel,
          completedLevels,
          totalStars,
          progressPercent,
        })
      );
    } catch (err) {
      console.warn('Failed to save level completion:', err);
    }
  };

  const finishExecution = async (result) => {
    if (timerRef.current) clearInterval(timerRef.current);
    setIsRunning(false);
    setIsPaused(false);
    setActiveBlockIndex(-1);
    setCollectedStars(result.collectedStars || []);

    const validation = validatePuzzleResult(
      result,
      level,
      workspaceBlocks.length
    );
    setStatusMessage(validation.feedback);

    if (validation.isCompleted) {
      setRobotTip('Excellent! You solved the puzzle!');
      await saveLevelCompletion(validation.starsEarned);
      if (navigation) {
        navigation.navigate('LevelCompletion', {
          levelId: level.id,
          starsEarned: validation.starsEarned,
          blocksUsed: workspaceBlocks.length,
        });
      }
    } else if (result.error) {
      setRobotTip('Can you turn left or right to avoid the obstacle?');
    } else {
      setRobotTip('Great try! Think about using a loop or checking your turns.');
    }
  };

  const handleReset = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    executionRef.current = null;
    setIsRunning(false);
    setIsPaused(false);
    setStepIndex(0);
    setActiveBlockIndex(-1);
    setRobotPos(level.start);
    setCollectedStars([]);
    setStatusMessage(level.description);
    setRobotTip('Robot reset! Ready to try again.');
  };

  const handleClear = () => {
    if (workspaceBlocks.length === 0) return;
    Alert.alert(
      'Clear Workspace',
      'Are you sure you want to remove all blocks?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: () => {
            setWorkspaceBlocks([]);
            handleReset();
          },
        },
      ]
    );
  };

  const startTimer = (result, startIdx) => {
    let idx = startIdx;
    timerRef.current = setInterval(() => {
      idx += 1;
      if (idx < result.steps.length) {
        setStepIndex(idx);
        setRobotPos(result.steps[idx]);
        setActiveBlockIndex((idx - 1) % Math.max(1, workspaceBlocks.length));
        setStatusMessage(`Executing step ${idx} of ${result.steps.length - 1}...`);
      } else {
        finishExecution(result);
      }
    }, 350);
  };

  const handleRun = () => {
    if (workspaceBlocks.length === 0) {
      setStatusMessage('Drag some coding blocks into the workspace first!');
      return;
    }

    if (isPaused && executionRef.current) {
      setIsPaused(false);
      setIsRunning(true);
      startTimer(executionRef.current, stepIndex);
      return;
    }

    handleReset();
    const result = executeProgram(workspaceBlocks, level);
    executionRef.current = result;
    setIsRunning(true);
    setStatusMessage('Running your program...');
    startTimer(result, 0);
  };

  const handlePause = () => {
    if (!isRunning) return;
    if (timerRef.current) clearInterval(timerRef.current);
    setIsRunning(false);
    setIsPaused(true);
    setStatusMessage(`Paused at step ${stepIndex}.`);
  };

  const handleStep = () => {
    if (workspaceBlocks.length === 0) {
      setStatusMessage('Drag some coding blocks into the workspace first!');
      return;
    }

    if (isRunning && timerRef.current) {
      clearInterval(timerRef.current);
      setIsRunning(false);
    }

    let result = executionRef.current;
    if (!result) {
      result = executeProgram(workspaceBlocks, level);
      executionRef.current = result;
    }

    const nextIdx = stepIndex + 1;
    if (nextIdx < result.steps.length) {
      setStepIndex(nextIdx);
      setRobotPos(result.steps[nextIdx]);
      setActiveBlockIndex((nextIdx - 1) % Math.max(1, workspaceBlocks.length));
      setStatusMessage(`Step ${nextIdx} of ${result.steps.length - 1}`);
    } else {
      finishExecution(result);
    }
  };

  const isSameCell = (a, b) => a.row === b.row && a.col === b.col;

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.container}>
          <View style={styles.headerRow}>
            <View style={styles.headerText}>
              <Text style={styles.levelTitle}>
                Level {level.levelNumber}: {level.title}
              </Text>
              <Text style={styles.statusText}>{statusMessage}</Text>
            </View>
            <Pressable
              onPress={() => setShowHint((prev) => !prev)}
              style={styles.hintBtn}
              accessibilityRole="button"
            >
              <Text style={styles.hintBtnText}>💡 Hint</Text>
            </Pressable>
          </View>

          {/* Friendly Robot Assistant */}
          <View style={styles.assistantCard}>
            <Text style={styles.assistantIcon}>🤖</Text>
            <Text style={styles.assistantText}>{robotTip}</Text>
          </View>

          {/* Hint & Learning Assistant Card */}
          {showHint ? (
            <View style={styles.hintCard}>
              <Text style={styles.hintTitle}>
                Concept: {level.learningConcept}
              </Text>
              <Text style={styles.hintBody}>{level.hint}</Text>
              <Pressable
                onPress={() => setShowExample((prev) => !prev)}
                style={styles.exampleToggle}
              >
                <Text style={styles.exampleToggleText}>
                  {showExample ? 'Hide Example Idea' : 'Show Step-by-Step Idea'}
                </Text>
              </Pressable>
              {showExample ? (
                <Text style={styles.exampleText}>
                  Try breaking the path into small moves, and use{' '}
                  {level.learningConcept} to keep your blocks under{' '}
                  {level.completionCondition?.maxBlocks || 6} blocks!
                </Text>
              ) : null}
            </View>
          ) : null}

          {/* 1. Puzzle Area */}
          <View style={styles.sectionCard}>
            <Text style={styles.sectionLabel}>1. Puzzle Maze</Text>
            <View style={styles.gridWrapper}>
              {Array.from({ length: level.gridSize.rows }).map((_, r) => (
                <View key={`row_${r}`} style={styles.gridRow}>
                  {Array.from({ length: level.gridSize.cols }).map((__, c) => {
                    const cell = { row: r, col: c };
                    const isRobot = isSameCell(robotPos, cell);
                    const isStart = isSameCell(level.start, cell);
                    const isDest = isSameCell(level.destination, cell);
                    const isObstacle = level.obstacles.some((o) =>
                      isSameCell(o, cell)
                    );
                    const isStar =
                      level.stars.some((s) => isSameCell(s, cell)) &&
                      !collectedStars.includes(`${r},${c}`);

                    let content = '';
                    if (isRobot) content = `🤖${DIR_ARROWS[robotPos.dir] || ''}`;
                    else if (isDest) content = '🏁';
                    else if (isObstacle) content = '🧱';
                    else if (isStar) content = '⭐';
                    else if (isStart) content = '🟢';

                    return (
                      <View
                        key={`cell_${r}_${c}`}
                        style={[
                          styles.gridCell,
                          isObstacle && styles.obstacleCell,
                          isDest && styles.destCell,
                          isStart && !isRobot && styles.startCell,
                        ]}
                      >
                        <Text style={styles.cellText}>{content}</Text>
                      </View>
                    );
                  })}
                </View>
              ))}
            </View>
          </View>

          {/* 2 & 3. Drag-and-Drop Toolbox & Workspace */}
          <DragDropWorkspace
            blocks={workspaceBlocks}
            onChangeBlocks={setWorkspaceBlocks}
            activeBlockIndex={activeBlockIndex}
          />

          {/* 4. Execution Controls */}
          <View style={styles.controlsCard}>
            <Text style={styles.sectionLabel}>4. Execution Controls</Text>
            <View style={styles.controlsRow}>
              <AppButton
                title={isPaused ? '▶ Resume' : '▶ Run'}
                variant="secondary"
                disabled={isRunning}
                onPress={handleRun}
                style={styles.controlBtn}
              />
              <AppButton
                title="⏭ Step"
                variant="primary"
                onPress={handleStep}
                style={styles.controlBtn}
              />
              <AppButton
                title="⏸ Pause"
                variant="outline"
                disabled={!isRunning}
                onPress={handlePause}
                style={styles.controlBtn}
              />
            </View>
            <View style={[styles.controlsRow, { marginTop: theme.spacing.sm }]}>
              <AppButton
                title="↺ Reset"
                variant="outline"
                onPress={handleReset}
                style={styles.controlBtn}
              />
              <AppButton
                title="🗑 Clear"
                variant="ghost"
                onPress={handleClear}
                style={styles.controlBtn}
              />
            </View>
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
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.md,
  },
  container: {
    width: '100%',
    maxWidth: 540,
    alignSelf: 'center',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.sm,
  },
  headerText: {
    flex: 1,
    marginRight: theme.spacing.sm,
  },
  levelTitle: {
    fontSize: theme.fontSizes.xl,
    fontWeight: theme.fontWeights.extrabold,
    color: theme.colors.primary,
  },
  statusText: {
    fontSize: theme.fontSizes.sm,
    color: theme.colors.textSecondary,
    marginTop: 2,
  },
  hintBtn: {
    backgroundColor: theme.colors.yellow,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.xs + 2,
    borderRadius: theme.borderRadius.pill,
  },
  hintBtnText: {
    fontSize: theme.fontSizes.sm,
    fontWeight: theme.fontWeights.extrabold,
    color: theme.colors.textOnYellow,
  },
  assistantCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.cardTurquoise,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.sm,
    marginBottom: theme.spacing.sm,
    borderWidth: 1.5,
    borderColor: theme.colors.secondaryLight,
  },
  assistantIcon: {
    fontSize: 22,
    marginRight: theme.spacing.sm,
  },
  assistantText: {
    flex: 1,
    fontSize: theme.fontSizes.sm,
    fontWeight: theme.fontWeights.semibold,
    color: theme.colors.text,
  },
  hintCard: {
    backgroundColor: theme.colors.cardYellow,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.md,
    borderWidth: 2,
    borderColor: theme.colors.yellow,
  },
  hintTitle: {
    fontSize: theme.fontSizes.sm,
    fontWeight: theme.fontWeights.extrabold,
    color: theme.colors.textOnYellow,
    marginBottom: 4,
  },
  hintBody: {
    fontSize: theme.fontSizes.sm,
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  exampleToggle: {
    alignSelf: 'flex-start',
    marginTop: 4,
  },
  exampleToggleText: {
    fontSize: theme.fontSizes.xs,
    fontWeight: theme.fontWeights.extrabold,
    color: theme.colors.primary,
  },
  exampleText: {
    fontSize: theme.fontSizes.xs,
    color: theme.colors.textSecondary,
    marginTop: 6,
  },
  sectionCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.md,
    borderWidth: 2,
    borderColor: theme.colors.border,
    ...theme.shadows.sm,
  },
  sectionLabel: {
    fontSize: theme.fontSizes.sm,
    fontWeight: theme.fontWeights.extrabold,
    color: theme.colors.text,
    marginBottom: theme.spacing.sm,
  },
  gridWrapper: {
    alignSelf: 'center',
    backgroundColor: theme.colors.backgroundSecondary,
    padding: theme.spacing.xs,
    borderRadius: theme.borderRadius.md,
    borderWidth: 2,
    borderColor: theme.colors.blueLight,
  },
  gridRow: {
    flexDirection: 'row',
  },
  gridCell: {
    width: 46,
    height: 46,
    margin: 2,
    borderRadius: theme.borderRadius.sm,
    backgroundColor: theme.colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  obstacleCell: {
    backgroundColor: theme.colors.cardOrange,
  },
  destCell: {
    backgroundColor: theme.colors.successLight,
  },
  startCell: {
    backgroundColor: theme.colors.cardTurquoise,
  },
  cellText: {
    fontSize: 18,
  },
  controlsCard: {
    backgroundColor: theme.colors.cardPurple,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    borderWidth: 2,
    borderColor: theme.colors.primaryLight,
  },
  controlsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: theme.spacing.sm,
  },
  controlBtn: {
    flex: 1,
  },
});

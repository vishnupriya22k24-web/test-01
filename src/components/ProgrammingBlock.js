import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import theme from '../theme/theme';

export const BLOCK_CATEGORIES = {
  MOVEMENT: 'movement',
  LOOP: 'loop',
  CONDITION: 'condition',
  FUNCTION: 'function',
  CONTROL: 'control',
};

export const PROGRAMMING_BLOCKS = {
  // Movement blocks
  MOVE_FORWARD: {
    type: 'MOVE_FORWARD',
    category: BLOCK_CATEGORIES.MOVEMENT,
    label: 'Move Forward',
    icon: '⬆️',
    color: theme.colors.blockMotion,
    isContainer: false,
  },
  TURN_LEFT: {
    type: 'TURN_LEFT',
    category: BLOCK_CATEGORIES.MOVEMENT,
    label: 'Turn Left',
    icon: '↩️',
    color: '#3B82F6',
    isContainer: false,
  },
  TURN_RIGHT: {
    type: 'TURN_RIGHT',
    category: BLOCK_CATEGORIES.MOVEMENT,
    label: 'Turn Right',
    icon: '↪️',
    color: '#2563EB',
    isContainer: false,
  },

  // Loop blocks
  REPEAT_2: {
    type: 'REPEAT_2',
    category: BLOCK_CATEGORIES.LOOP,
    label: 'Repeat 2 Times',
    icon: '🔁',
    color: theme.colors.blockControl,
    params: { count: 2 },
    isContainer: true,
  },
  REPEAT_3: {
    type: 'REPEAT_3',
    category: BLOCK_CATEGORIES.LOOP,
    label: 'Repeat 3 Times',
    icon: '🔂',
    color: '#F97316',
    params: { count: 3 },
    isContainer: true,
  },
  REPEAT_5: {
    type: 'REPEAT_5',
    category: BLOCK_CATEGORIES.LOOP,
    label: 'Repeat 5 Times',
    icon: '♻️',
    color: '#EA580C',
    params: { count: 5 },
    isContainer: true,
  },

  // Condition blocks
  IF_PATH_CLEAR: {
    type: 'IF_PATH_CLEAR',
    category: BLOCK_CATEGORIES.CONDITION,
    label: 'If Path Is Clear',
    icon: '❓',
    color: theme.colors.blockLogic,
    isContainer: true,
  },
  IF_OBSTACLE_AHEAD: {
    type: 'IF_OBSTACLE_AHEAD',
    category: BLOCK_CATEGORIES.CONDITION,
    label: 'If Obstacle Ahead',
    icon: '🚧',
    color: '#0D9488',
    isContainer: true,
  },
  ELSE: {
    type: 'ELSE',
    category: BLOCK_CATEGORIES.CONDITION,
    label: 'Else',
    icon: '🔀',
    color: '#14B8A6',
    isContainer: true,
  },

  // Function blocks
  CREATE_FUNCTION: {
    type: 'CREATE_FUNCTION',
    category: BLOCK_CATEGORIES.FUNCTION,
    label: 'Create Function',
    icon: '🛠️',
    color: theme.colors.blockLooks,
    params: { name: 'myFunc' },
    isContainer: true,
  },
  DEFINE_FUNCTION: {
    type: 'DEFINE_FUNCTION',
    category: BLOCK_CATEGORIES.FUNCTION,
    label: 'Define Function',
    icon: '📦',
    color: '#6D28D9',
    params: { name: 'myFunc' },
    isContainer: true,
  },
  CALL_FUNCTION: {
    type: 'CALL_FUNCTION',
    category: BLOCK_CATEGORIES.FUNCTION,
    label: 'Call Function',
    icon: '▶️',
    color: '#8B5CF6',
    params: { name: 'myFunc' },
    isContainer: false,
  },

  // Control blocks
  START: {
    type: 'START',
    category: BLOCK_CATEGORIES.CONTROL,
    label: 'Start',
    icon: '🟢',
    color: theme.colors.success,
    isContainer: false,
  },
  END: {
    type: 'END',
    category: BLOCK_CATEGORIES.CONTROL,
    label: 'End',
    icon: '🛑',
    color: theme.colors.error,
    isContainer: false,
  },
};

export function createBlockInstance(type) {
  const template = PROGRAMMING_BLOCKS[type];
  if (!template) return null;
  return {
    id: `${type}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    type: template.type,
    category: template.category,
    label: template.label,
    icon: template.icon,
    color: template.color,
    params: template.params ? { ...template.params } : {},
    isContainer: template.isContainer,
    children: template.isContainer ? [] : undefined,
  };
}

export default function ProgrammingBlock({
  block,
  orderNumber,
  isActive = false,
  onDelete,
  onMoveUp,
  onMoveDown,
  children,
}) {
  return (
    <View
      style={[
        styles.blockCard,
        { backgroundColor: block.color },
        isActive && styles.activeBlockCard,
      ]}
    >
      <View style={styles.headerRow}>
        <View style={styles.leftInfo}>
          {orderNumber !== undefined ? (
            <View style={styles.orderBadge}>
              <Text style={styles.orderText}>{orderNumber}</Text>
            </View>
          ) : null}
          <Text style={styles.icon}>{block.icon}</Text>
          <Text style={styles.label}>{block.label}</Text>
        </View>

        <View style={styles.actions}>
          {onMoveUp ? (
            <Pressable onPress={onMoveUp} hitSlop={6} style={styles.actionBtn}>
              <Text style={styles.actionText}>▲</Text>
            </Pressable>
          ) : null}
          {onMoveDown ? (
            <Pressable onPress={onMoveDown} hitSlop={6} style={styles.actionBtn}>
              <Text style={styles.actionText}>▼</Text>
            </Pressable>
          ) : null}
          {onDelete ? (
            <Pressable onPress={onDelete} hitSlop={6} style={styles.actionBtn}>
              <Text style={styles.actionText}>✕</Text>
            </Pressable>
          ) : null}
        </View>
      </View>

      {block.isContainer ? (
        <View style={styles.nestedContainer}>{children}</View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  blockCard: {
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.sm,
    marginBottom: theme.spacing.xs,
    ...theme.shadows.sm,
  },
  activeBlockCard: {
    borderWidth: 3,
    borderColor: theme.colors.yellow,
    ...theme.shadows.lg,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  leftInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  orderBadge: {
    width: 22,
    height: 22,
    borderRadius: theme.borderRadius.pill,
    backgroundColor: 'rgba(255,255,255,0.28)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: theme.spacing.xs,
  },
  orderText: {
    color: theme.colors.textOnPrimary,
    fontSize: theme.fontSizes.xs,
    fontWeight: theme.fontWeights.extrabold,
  },
  icon: {
    fontSize: 16,
    marginRight: theme.spacing.xs,
  },
  label: {
    color: theme.colors.textOnPrimary,
    fontSize: theme.fontSizes.sm,
    fontWeight: theme.fontWeights.bold,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  actionBtn: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: theme.borderRadius.sm,
    backgroundColor: 'rgba(0,0,0,0.18)',
  },
  actionText: {
    color: theme.colors.textOnPrimary,
    fontSize: theme.fontSizes.xs,
    fontWeight: theme.fontWeights.extrabold,
  },
  nestedContainer: {
    marginTop: theme.spacing.xs,
    marginLeft: theme.spacing.md,
    padding: theme.spacing.xs,
    borderRadius: theme.borderRadius.sm,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: 'rgba(255,255,255,0.65)',
  },
});

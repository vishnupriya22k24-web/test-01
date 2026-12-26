import React, { useRef, useState } from 'react';
import {
  Animated,
  PanResponder,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import ProgrammingBlock, {
  createBlockInstance,
  PROGRAMMING_BLOCKS,
} from './ProgrammingBlock';
import theme from '../theme/theme';

function DraggableToolboxItem({ block, onDropBlock }) {
  const pan = useRef(new Animated.ValueXY()).current;
  const [dragging, setDragging] = useState(false);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        setDragging(true);
      },
      onPanResponderMove: Animated.event([null, { dx: pan.x, dy: pan.y }], {
        useNativeDriver: false,
      }),
      onPanResponderRelease: (_, gestureState) => {
        setDragging(false);
        onDropBlock(block.type, gestureState.moveX, gestureState.moveY);
        Animated.spring(pan, {
          toValue: { x: 0, y: 0 },
          useNativeDriver: false,
        }).start();
      },
      onPanResponderTerminate: () => {
        setDragging(false);
        Animated.spring(pan, {
          toValue: { x: 0, y: 0 },
          useNativeDriver: false,
        }).start();
      },
    })
  ).current;

  return (
    <Animated.View
      {...panResponder.panHandlers}
      style={[
        styles.toolboxChip,
        { backgroundColor: block.color },
        dragging && styles.draggingChip,
        { transform: pan.getTranslateTransform() },
      ]}
    >
      <Text style={styles.chipText}>
        {block.icon} {block.label}
      </Text>
    </Animated.View>
  );
}

export default function DragDropWorkspace({
  blocks,
  onChangeBlocks,
  toolboxTypes,
  activeBlockIndex = -1,
}) {
  const workspaceRef = useRef(null);
  const [workspaceBounds, setWorkspaceBounds] = useState(null);
  const [activeContainerId, setActiveContainerId] = useState(null);

  const measureWorkspace = () => {
    if (workspaceRef.current) {
      workspaceRef.current.measureInWindow((x, y, width, height) => {
        setWorkspaceBounds({ x, y, width, height });
      });
    }
  };

  const addBlockToTarget = (type, targetContainerId = null) => {
    const newBlock = createBlockInstance(type);
    if (!newBlock) return;

    if (!targetContainerId) {
      onChangeBlocks([...blocks, newBlock]);
      return;
    }

    const insertIntoContainer = (list) =>
      list.map((item) => {
        if (item.id === targetContainerId && item.isContainer) {
          return { ...item, children: [...(item.children || []), newBlock] };
        }
        if (item.children) {
          return { ...item, children: insertIntoContainer(item.children) };
        }
        return item;
      });

    onChangeBlocks(insertIntoContainer(blocks));
  };

  const handleDropFromToolbox = (type, moveX, moveY) => {
    if (!workspaceBounds) {
      addBlockToTarget(type, activeContainerId);
      return;
    }
    const insideX =
      moveX >= workspaceBounds.x &&
      moveX <= workspaceBounds.x + workspaceBounds.width;
    const insideY =
      moveY >= workspaceBounds.y &&
      moveY <= workspaceBounds.y + workspaceBounds.height;

    if (insideX && insideY) {
      addBlockToTarget(type, activeContainerId);
    }
  };

  const deleteBlockById = (id, list = blocks) =>
    list
      .filter((item) => item.id !== id)
      .map((item) =>
        item.children
          ? { ...item, children: deleteBlockById(id, item.children) }
          : item
      );

  const moveBlock = (index, direction, list, updater) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= list.length) return;
    const next = [...list];
    const [removed] = next.splice(index, 1);
    next.splice(targetIndex, 0, removed);
    updater(next);
  };

  const renderBlockList = (list, depth = 0, parentUpdater = onChangeBlocks) =>
    list.map((block, index) => (
      <ProgrammingBlock
        key={block.id}
        block={block}
        orderNumber={depth === 0 ? index + 1 : undefined}
        isActive={depth === 0 && index === activeBlockIndex}
        onMoveUp={
          index > 0
            ? () => moveBlock(index, -1, list, parentUpdater)
            : undefined
        }
        onMoveDown={
          index < list.length - 1
            ? () => moveBlock(index, 1, list, parentUpdater)
            : undefined
        }
        onDelete={() => onChangeBlocks(deleteBlockById(block.id))}
      >
        {block.isContainer ? (
          <View>
            <Text
              onPress={() =>
                setActiveContainerId(
                  activeContainerId === block.id ? null : block.id
                )
              }
              style={[
                styles.nestTarget,
                activeContainerId === block.id && styles.nestTargetActive,
              ]}
            >
              {activeContainerId === block.id
                ? '✓ Dropping into this block (tap to exit)'
                : '+ Tap to drop blocks inside'}
            </Text>
            {(block.children || []).length > 0
              ? renderBlockList(block.children, depth + 1, (nextChildren) => {
                  const updateChildren = (items) =>
                    items.map((it) =>
                      it.id === block.id
                        ? { ...it, children: nextChildren }
                        : it.children
                        ? { ...it, children: updateChildren(it.children) }
                        : it
                    );
                  onChangeBlocks(updateChildren(blocks));
                })
              : null}
          </View>
        ) : null}
      </ProgrammingBlock>
    ));

  const availableBlocks = (toolboxTypes || Object.keys(PROGRAMMING_BLOCKS))
    .map((t) => PROGRAMMING_BLOCKS[t])
    .filter(Boolean);

  return (
    <View>
      {/* Toolbox */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>
          Drag Blocks Into Workspace
        </Text>
        <View style={styles.toolboxGrid}>
          {availableBlocks.map((block) => (
            <DraggableToolboxItem
              key={block.type}
              block={block}
              onDropBlock={handleDropFromToolbox}
            />
          ))}
        </View>
      </View>

      {/* Drop-target Workspace */}
      <View
        ref={workspaceRef}
        onLayout={measureWorkspace}
        style={styles.workspaceCard}
      >
        <Text style={styles.sectionTitle}>
          Coding Workspace ({blocks.length} top-level blocks)
        </Text>
        {blocks.length === 0 ? (
          <View style={styles.emptyBox}>
            <Text style={styles.emptyText}>
              Drag and drop blocks here to build your program!
            </Text>
          </View>
        ) : (
          renderBlockList(blocks)
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.md,
    borderWidth: 2,
    borderColor: theme.colors.border,
    zIndex: 10,
  },
  workspaceCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.md,
    borderWidth: 2,
    borderColor: theme.colors.primaryLight,
    minHeight: 140,
  },
  sectionTitle: {
    fontSize: theme.fontSizes.sm,
    fontWeight: theme.fontWeights.extrabold,
    color: theme.colors.text,
    marginBottom: theme.spacing.sm,
  },
  toolboxGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.xs,
  },
  toolboxChip: {
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs + 2,
    borderRadius: theme.borderRadius.md,
    ...theme.shadows.sm,
  },
  draggingChip: {
    opacity: 0.9,
    elevation: 10,
    zIndex: 999,
  },
  chipText: {
    color: theme.colors.textOnPrimary,
    fontSize: theme.fontSizes.xs,
    fontWeight: theme.fontWeights.bold,
  },
  emptyBox: {
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.lg,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: theme.fontSizes.sm,
    color: theme.colors.textMuted,
    textAlign: 'center',
  },
  nestTarget: {
    fontSize: theme.fontSizes.xs,
    fontWeight: theme.fontWeights.bold,
    color: theme.colors.textOnPrimary,
    paddingVertical: 4,
    paddingHorizontal: 6,
    borderRadius: theme.borderRadius.sm,
    marginBottom: 4,
    backgroundColor: 'rgba(0,0,0,0.15)',
  },
  nestTargetActive: {
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
});

/**
 * Validates puzzle execution results against level completion conditions
 * and computes a 3-star efficiency rating.
 */

export function calculateStarRating(blocksUsed, level) {
  const maxBlocks = level?.completionCondition?.maxBlocks || 8;
  if (blocksUsed <= maxBlocks) return 3;
  if (blocksUsed <= maxBlocks + 2) return 2;
  return 1;
}

export function validatePuzzleResult(executionResult, level, blocksUsed) {
  if (!executionResult) {
    return {
      isCompleted: false,
      starsEarned: 0,
      feedback: 'Press Run or Step to test your program!',
    };
  }

  if (executionResult.error) {
    return {
      isCompleted: false,
      starsEarned: 0,
      feedback: executionResult.error,
    };
  }

  if (!executionResult.reachedGoal) {
    return {
      isCompleted: false,
      starsEarned: 0,
      feedback:
        'Your robot did not reach the finish flag yet. Try adding or adjusting blocks!',
    };
  }

  const requiredStars = (level.stars || []).length;
  const collectedCount = (executionResult.collectedStars || []).length;

  if (requiredStars > 0 && collectedCount < requiredStars) {
    return {
      isCompleted: false,
      starsEarned: 0,
      feedback: `You reached the goal, but collected ${collectedCount}/${requiredStars} stars. Grab all stars to complete the level!`,
    };
  }

  const starsEarned = calculateStarRating(blocksUsed, level);
  return {
    isCompleted: true,
    starsEarned,
    feedback: 'Excellent! You solved the puzzle!',
  };
}

import { parseProgram } from './blockParser.js';
import {
  isObstacleAhead,
  isPathClear,
  moveForward,
  turnLeft,
  turnRight,
} from './movementEngine.js';

const MAX_STEPS = 200;

/**
 * Interprets and executes parsed programming blocks against a level.
 * Returns execution trace, final robot position, collected stars, and win status.
 */
export function executeProgram(blocks, level) {
  const { ast, functions, errors } = parseProgram(blocks);
  if (errors.length > 0) {
    return {
      success: false,
      error: errors[0],
      steps: [level.start],
      collectedStars: [],
      reachedGoal: false,
    };
  }

  let currentPos = { ...level.start };
  const steps = [{ ...currentPos }];
  const collectedStarKeys = new Set();
  let stepCount = 0;
  let halted = false;
  let runtimeError = null;

  const collectStarAt = (pos) => {
    const star = (level.stars || []).find(
      (s) => s.row === pos.row && s.col === pos.col
    );
    if (star) {
      collectedStarKeys.add(`${star.row},${star.col}`);
    }
  };

  collectStarAt(currentPos);

  const runNodes = (nodes) => {
    for (const node of nodes) {
      if (halted) return;
      stepCount += 1;
      if (stepCount > MAX_STEPS) {
        halted = true;
        runtimeError = 'Program stopped: too many steps (possible infinite loop).';
        return;
      }

      switch (node.type) {
        case 'START':
          break;

        case 'END':
          halted = true;
          return;

        case 'MOVE_FORWARD': {
          const res = moveForward(currentPos, level);
          if (!res.success) {
            halted = true;
            runtimeError = res.error;
            return;
          }
          currentPos = res.pos;
          steps.push({ ...currentPos });
          collectStarAt(currentPos);
          break;
        }

        case 'TURN_LEFT':
          currentPos = { ...currentPos, dir: turnLeft(currentPos.dir) };
          steps.push({ ...currentPos });
          break;

        case 'TURN_RIGHT':
          currentPos = { ...currentPos, dir: turnRight(currentPos.dir) };
          steps.push({ ...currentPos });
          break;

        case 'REPEAT':
          for (let i = 0; i < node.count; i += 1) {
            if (halted) return;
            runNodes(node.body);
          }
          break;

        case 'IF_PATH_CLEAR':
          if (isPathClear(currentPos, level)) {
            runNodes(node.thenBranch);
          } else if (node.elseBranch?.length) {
            runNodes(node.elseBranch);
          }
          break;

        case 'IF_OBSTACLE_AHEAD':
          if (isObstacleAhead(currentPos, level)) {
            runNodes(node.thenBranch);
          } else if (node.elseBranch?.length) {
            runNodes(node.elseBranch);
          }
          break;

        case 'CALL_FUNCTION': {
          const fnName = node.params?.name || 'myFunc';
          const fnBody = functions[fnName];
          if (!fnBody) {
            halted = true;
            runtimeError = `Function "${fnName}" is not defined.`;
            return;
          }
          runNodes(fnBody);
          break;
        }

        default:
          halted = true;
          runtimeError = `Unknown instruction: ${node.type}`;
          return;
      }
    }
  };

  runNodes(ast);

  const reachedGoal =
    currentPos.row === level.destination.row &&
    currentPos.col === level.destination.col;

  return {
    success: !runtimeError && reachedGoal,
    error: runtimeError,
    steps,
    finalPos: currentPos,
    collectedStars: Array.from(collectedStarKeys),
    reachedGoal,
  };
}

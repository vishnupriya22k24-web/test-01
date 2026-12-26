import test from 'node:test';
import assert from 'node:assert/strict';
import {
  moveForward,
  turnLeft,
  turnRight,
  isPathClear,
  isObstacleAhead,
} from '../engine/movementEngine.js';
import { parseProgram } from '../engine/blockParser.js';
import { executeProgram } from '../engine/blockExecutor.js';
import {
  calculateStarRating,
  validatePuzzleResult,
} from '../engine/puzzleValidator.js';

const sampleLevel = {
  id: 'test_level',
  gridSize: { rows: 4, cols: 4 },
  start: { row: 2, col: 0, dir: 'RIGHT' },
  destination: { row: 2, col: 3 },
  obstacles: [{ row: 1, col: 1 }],
  stars: [
    { row: 2, col: 1 },
    { row: 2, col: 2 },
  ],
  completionCondition: { maxBlocks: 4 },
};

test('Movement logic: turnLeft, turnRight, moveForward, and obstacle detection', () => {
  assert.equal(turnLeft('RIGHT'), 'UP');
  assert.equal(turnRight('RIGHT'), 'DOWN');

  const moved = moveForward({ row: 2, col: 0, dir: 'RIGHT' }, sampleLevel);
  assert.equal(moved.success, true);
  assert.deepEqual(moved.pos, { row: 2, col: 1, dir: 'RIGHT' });

  const blocked = moveForward({ row: 1, col: 0, dir: 'RIGHT' }, sampleLevel);
  assert.equal(blocked.success, false);

  assert.equal(isPathClear({ row: 2, col: 0, dir: 'RIGHT' }, sampleLevel), true);
  assert.equal(
    isObstacleAhead({ row: 1, col: 0, dir: 'RIGHT' }, sampleLevel),
    true
  );
});

test('Block parser: detects invalid instructions', () => {
  const { errors } = parseProgram([{ type: 'INVALID_BLOCK' }]);
  assert.equal(errors.length, 1);
});

test('Loop execution: REPEAT_3 moves robot 3 cells forward', () => {
  const program = [
    {
      type: 'REPEAT_3',
      params: { count: 3 },
      children: [{ type: 'MOVE_FORWARD' }],
    },
  ];
  const result = executeProgram(program, sampleLevel);
  assert.equal(result.success, true);
  assert.equal(result.reachedGoal, true);
  assert.equal(result.collectedStars.length, 2);
});

test('Conditional execution: IF_OBSTACLE_AHEAD / ELSE branches', () => {
  const program = [
    {
      type: 'IF_OBSTACLE_AHEAD',
      children: [{ type: 'TURN_RIGHT' }],
      elseBranch: [],
    },
    {
      type: 'ELSE',
      children: [{ type: 'MOVE_FORWARD' }],
    },
  ];
  const result = executeProgram(program, sampleLevel);
  assert.deepEqual(result.finalPos, { row: 2, col: 1, dir: 'RIGHT' });
});

test('Function execution: DEFINE_FUNCTION and CALL_FUNCTION', () => {
  const program = [
    {
      type: 'DEFINE_FUNCTION',
      params: { name: 'step3' },
      children: [
        { type: 'MOVE_FORWARD' },
        { type: 'MOVE_FORWARD' },
        { type: 'MOVE_FORWARD' },
      ],
    },
    { type: 'CALL_FUNCTION', params: { name: 'step3' } },
  ];
  const result = executeProgram(program, sampleLevel);
  assert.equal(result.success, true);
  assert.equal(result.reachedGoal, true);
});

test('Puzzle validation and star calculation', () => {
  assert.equal(calculateStarRating(3, sampleLevel), 3);
  assert.equal(calculateStarRating(6, sampleLevel), 2);
  assert.equal(calculateStarRating(10, sampleLevel), 1);

  const valid = validatePuzzleResult(
    { reachedGoal: true, collectedStars: ['2,1', '2,2'] },
    sampleLevel,
    3
  );
  assert.equal(valid.isCompleted, true);
  assert.equal(valid.starsEarned, 3);

  const missingStars = validatePuzzleResult(
    { reachedGoal: true, collectedStars: ['2,1'] },
    sampleLevel,
    3
  );
  assert.equal(missingStars.isCompleted, false);
});

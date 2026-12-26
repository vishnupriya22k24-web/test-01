/**
 * Grid movement and sensor helpers for the LittleCoders robot.
 */

const DIRECTIONS = ['UP', 'RIGHT', 'DOWN', 'LEFT'];

const DELTA = {
  UP: { dr: -1, dc: 0 },
  RIGHT: { dr: 0, dc: 1 },
  DOWN: { dr: 1, dc: 0 },
  LEFT: { dr: 0, dc: -1 },
};

export function turnLeft(dir) {
  const idx = DIRECTIONS.indexOf(dir);
  return DIRECTIONS[(idx + 3) % 4];
}

export function turnRight(dir) {
  const idx = DIRECTIONS.indexOf(dir);
  return DIRECTIONS[(idx + 1) % 4];
}

export function getNextPosition(pos) {
  const delta = DELTA[pos.dir] || { dr: 0, dc: 0 };
  return {
    row: pos.row + delta.dr,
    col: pos.col + delta.dc,
    dir: pos.dir,
  };
}

export function isOutOfBounds(pos, gridSize) {
  return (
    pos.row < 0 ||
    pos.col < 0 ||
    pos.row >= gridSize.rows ||
    pos.col >= gridSize.cols
  );
}

export function isObstacle(pos, obstacles = []) {
  return obstacles.some((obs) => obs.row === pos.row && obs.col === pos.col);
}

export function isPathClear(pos, level) {
  const next = getNextPosition(pos);
  return (
    !isOutOfBounds(next, level.gridSize) &&
    !isObstacle(next, level.obstacles)
  );
}

export function isObstacleAhead(pos, level) {
  return !isPathClear(pos, level);
}

export function moveForward(pos, level) {
  const next = getNextPosition(pos);
  if (isOutOfBounds(next, level.gridSize)) {
    return {
      success: false,
      pos,
      error: 'Robot bumped into the edge of the grid!',
    };
  }
  if (isObstacle(next, level.obstacles)) {
    return {
      success: false,
      pos,
      error: 'Robot bumped into an obstacle!',
    };
  }
  return { success: true, pos: next };
}

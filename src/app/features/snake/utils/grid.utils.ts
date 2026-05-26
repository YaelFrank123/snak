import { Direction, Position } from '../models/snake.models';

export type CellType =
  | 'empty'
  | 'snake'
  | 'head'
  | 'fruit'
  | 'fruit-warning'
  | 'bonus-fruit'
  | 'bonus-fruit-warning';

/** Builds a full NxN grid in one pass — avoids per-cell function calls in the template. */
export function buildGrid(
  boardSize: number,
  snake: Position[],
  fruit: Position | null,
  fruitWarning: boolean,
  bonusFruit: Position | null = null,
  bonusFruitWarning: boolean = false,
): CellType[][] {
  const grid: CellType[][] = Array.from({ length: boardSize }, () =>
    new Array<CellType>(boardSize).fill('empty'),
  );

  if (fruit !== null) {
    grid[fruit.row][fruit.col] = fruitWarning ? 'fruit-warning' : 'fruit';
  }

  if (bonusFruit !== null) {
    grid[bonusFruit.row][bonusFruit.col] = bonusFruitWarning
      ? 'bonus-fruit-warning'
      : 'bonus-fruit';
  }

  // Snake is drawn last so it always wins any accidental fruit-placement overlap
  for (let i = snake.length - 1; i >= 0; i--) {
    grid[snake[i].row][snake[i].col] = i === 0 ? 'head' : 'snake';
  }

  return grid;
}

export function isOutOfBounds(pos: Position, boardSize: number): boolean {
  return pos.row < 0 || pos.row >= boardSize || pos.col < 0 || pos.col >= boardSize;
}

export function positionsEqual(a: Position, b: Position): boolean {
  return a.row === b.row && a.col === b.col;
}

export function movePosition(pos: Position, direction: Direction): Position {
  switch (direction) {
    case 'up':    return { row: pos.row - 1, col: pos.col };
    case 'down':  return { row: pos.row + 1, col: pos.col };
    case 'left':  return { row: pos.row, col: pos.col - 1 };
    case 'right': return { row: pos.row, col: pos.col + 1 };
  }
}

/** Wraps a position to the opposite side of the board (teleport mode). */
export function wrapPosition(pos: Position, boardSize: number): Position {
  return {
    row: (pos.row + boardSize) % boardSize,
    col: (pos.col + boardSize) % boardSize,
  };
}

/** Returns true if the proposed direction is a 180-degree reverse (not allowed). */
export function isReverseDirection(current: Direction, next: Direction): boolean {
  return (
    (current === 'up'    && next === 'down') ||
    (current === 'down'  && next === 'up') ||
    (current === 'left'  && next === 'right') ||
    (current === 'right' && next === 'left')
  );
}

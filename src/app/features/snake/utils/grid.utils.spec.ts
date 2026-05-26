import { describe, it, expect } from 'vitest';
import {
  buildGrid,
  isOutOfBounds,
  isReverseDirection,
  movePosition,
  positionsEqual,
  wrapPosition,
} from './grid.utils';

describe('grid.utils', () => {

  describe('positionsEqual', () => {
    it('returns true for identical positions', () => {
      expect(positionsEqual({ row: 3, col: 5 }, { row: 3, col: 5 })).toBe(true);
    });

    it('returns false when row differs', () => {
      expect(positionsEqual({ row: 1, col: 5 }, { row: 2, col: 5 })).toBe(false);
    });

    it('returns false when col differs', () => {
      expect(positionsEqual({ row: 3, col: 4 }, { row: 3, col: 5 })).toBe(false);
    });

    it('returns true for origin (0,0)', () => {
      expect(positionsEqual({ row: 0, col: 0 }, { row: 0, col: 0 })).toBe(true);
    });

    it('returns false when both row and col differ', () => {
      expect(positionsEqual({ row: 1, col: 2 }, { row: 3, col: 4 })).toBe(false);
    });
  });

  describe('isOutOfBounds', () => {
    const size = 10;

    it('returns false for a cell inside the grid', () => {
      expect(isOutOfBounds({ row: 5, col: 5 }, size)).toBe(false);
    });

    it('returns true for negative row', () => {
      expect(isOutOfBounds({ row: -1, col: 5 }, size)).toBe(true);
    });

    it('returns true for row equal to boardSize', () => {
      expect(isOutOfBounds({ row: 10, col: 5 }, size)).toBe(true);
    });

    it('returns true for row greater than boardSize', () => {
      expect(isOutOfBounds({ row: 15, col: 5 }, size)).toBe(true);
    });

    it('returns true for negative col', () => {
      expect(isOutOfBounds({ row: 5, col: -1 }, size)).toBe(true);
    });

    it('returns true for col equal to boardSize', () => {
      expect(isOutOfBounds({ row: 5, col: 10 }, size)).toBe(true);
    });

    it('returns false for top-left corner', () => {
      expect(isOutOfBounds({ row: 0, col: 0 }, size)).toBe(false);
    });

    it('returns false for bottom-right corner', () => {
      expect(isOutOfBounds({ row: 9, col: 9 }, size)).toBe(false);
    });

    it('returns true when both row and col are out of bounds', () => {
      expect(isOutOfBounds({ row: -1, col: -1 }, size)).toBe(true);
    });
  });

  describe('movePosition', () => {
    const origin = { row: 5, col: 5 };

    it('moves up (decrements row)', () => {
      expect(movePosition(origin, 'up')).toEqual({ row: 4, col: 5 });
    });

    it('moves down (increments row)', () => {
      expect(movePosition(origin, 'down')).toEqual({ row: 6, col: 5 });
    });

    it('moves left (decrements col)', () => {
      expect(movePosition(origin, 'left')).toEqual({ row: 5, col: 4 });
    });

    it('moves right (increments col)', () => {
      expect(movePosition(origin, 'right')).toEqual({ row: 5, col: 6 });
    });

    it('does not mutate the original position', () => {
      const pos = { row: 5, col: 5 };
      movePosition(pos, 'up');
      expect(pos).toEqual({ row: 5, col: 5 });
    });

    it('can produce a negative position (no clamping)', () => {
      expect(movePosition({ row: 0, col: 0 }, 'up')).toEqual({ row: -1, col: 0 });
    });
  });

  describe('wrapPosition', () => {
    const size = 10;

    it('wraps row -1 to 9 (top → bottom)', () => {
      expect(wrapPosition({ row: -1, col: 5 }, size)).toEqual({ row: 9, col: 5 });
    });

    it('wraps row 10 to 0 (bottom → top)', () => {
      expect(wrapPosition({ row: 10, col: 5 }, size)).toEqual({ row: 0, col: 5 });
    });

    it('wraps col -1 to 9 (left → right)', () => {
      expect(wrapPosition({ row: 5, col: -1 }, size)).toEqual({ row: 5, col: 9 });
    });

    it('wraps col 10 to 0 (right → left)', () => {
      expect(wrapPosition({ row: 5, col: 10 }, size)).toEqual({ row: 5, col: 0 });
    });

    it('does not change a valid interior position', () => {
      expect(wrapPosition({ row: 5, col: 5 }, size)).toEqual({ row: 5, col: 5 });
    });

    it('wraps row -2 correctly', () => {
      expect(wrapPosition({ row: -2, col: 3 }, size)).toEqual({ row: 8, col: 3 });
    });
  });

  describe('isReverseDirection', () => {
    it('up → down is reverse',    () => expect(isReverseDirection('up',    'down')).toBe(true));
    it('down → up is reverse',    () => expect(isReverseDirection('down',  'up')).toBe(true));
    it('left → right is reverse', () => expect(isReverseDirection('left',  'right')).toBe(true));
    it('right → left is reverse', () => expect(isReverseDirection('right', 'left')).toBe(true));

    it('up → left is not reverse',             () => expect(isReverseDirection('up',    'left')).toBe(false));
    it('right → up is not reverse',            () => expect(isReverseDirection('right', 'up')).toBe(false));
    it('same direction is not a reverse turn', () => expect(isReverseDirection('right', 'right')).toBe(false));
  });

  describe('buildGrid', () => {
    it('fills all cells with "empty" when snake and fruit are absent', () => {
      const grid = buildGrid(3, [], null, false);
      grid.forEach(row => row.forEach(cell => expect(cell).toBe('empty')));
    });

    it('produces correct grid dimensions', () => {
      const grid = buildGrid(5, [], null, false);
      expect(grid.length).toBe(5);
      grid.forEach(row => expect(row.length).toBe(5));
    });

    it('marks snake head as "head"', () => {
      const grid = buildGrid(3, [{ row: 1, col: 1 }], null, false);
      expect(grid[1][1]).toBe('head');
    });

    it('marks snake body segments as "snake"', () => {
      const snake = [{ row: 1, col: 2 }, { row: 1, col: 1 }, { row: 1, col: 0 }];
      const grid = buildGrid(3, snake, null, false);
      expect(grid[1][2]).toBe('head');
      expect(grid[1][1]).toBe('snake');
      expect(grid[1][0]).toBe('snake');
    });

    it('marks fruit as "fruit"', () => {
      const grid = buildGrid(3, [], { row: 2, col: 2 }, false);
      expect(grid[2][2]).toBe('fruit');
    });

    it('marks fruit as "fruit-warning" when fruitWarning is true', () => {
      const grid = buildGrid(3, [], { row: 0, col: 0 }, true);
      expect(grid[0][0]).toBe('fruit-warning');
    });

    it('marks bonus fruit as "bonus-fruit"', () => {
      const grid = buildGrid(3, [], null, false, { row: 1, col: 2 }, false);
      expect(grid[1][2]).toBe('bonus-fruit');
    });

    it('marks bonus fruit as "bonus-fruit-warning" when warning is true', () => {
      const grid = buildGrid(3, [], null, false, { row: 0, col: 1 }, true);
      expect(grid[0][1]).toBe('bonus-fruit-warning');
    });

    it('does not mark bonus-fruit when bonusFruit is null', () => {
      const grid = buildGrid(3, [], null, false, null, false);
      expect(grid.flat().some(c => c === 'bonus-fruit')).toBe(false);
    });

    it('all unoccupied cells remain "empty"', () => {
      const grid = buildGrid(3, [{ row: 0, col: 0 }], { row: 2, col: 2 }, false);
      expect(grid[1][1]).toBe('empty');
    });
  });

});

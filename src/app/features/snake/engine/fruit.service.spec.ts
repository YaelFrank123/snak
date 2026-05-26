import { describe, it, expect, beforeEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { FruitService } from './fruit.service';
import { positionsEqual } from '../utils/grid.utils';

describe('FruitService', () => {
  let service: FruitService;
  const BOARD_SIZE = 10;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(FruitService);
  });

  describe('generateFruit', () => {
    it('returns a position within board bounds', () => {
      const result = service.generateFruit(BOARD_SIZE, []);
      expect(result).not.toBeNull();
      expect(result!.row).toBeGreaterThanOrEqual(0);
      expect(result!.row).toBeLessThan(BOARD_SIZE);
      expect(result!.col).toBeGreaterThanOrEqual(0);
      expect(result!.col).toBeLessThan(BOARD_SIZE);
    });

    it('does not return a position occupied by the snake', () => {
      const occupied = [{ row: 5, col: 5 }];
      for (let i = 0; i < 50; i++) {
        const result = service.generateFruit(BOARD_SIZE, occupied);
        expect(positionsEqual(result!, { row: 5, col: 5 })).toBe(false);
      }
    });

    it('does not overlap any of several occupied positions', () => {
      const occupied = [{ row: 0, col: 0 }, { row: 1, col: 1 }, { row: 2, col: 2 }];
      for (let i = 0; i < 50; i++) {
        const result = service.generateFruit(BOARD_SIZE, occupied);
        expect(occupied.some(p => positionsEqual(result!, p))).toBe(false);
      }
    });

    it('returns the only free cell when the board is almost full', () => {
      const occupied = [];
      for (let r = 0; r < BOARD_SIZE; r++) {
        for (let c = 0; c < BOARD_SIZE; c++) {
          if (!(r === 3 && c === 7)) occupied.push({ row: r, col: c });
        }
      }
      const result = service.generateFruit(BOARD_SIZE, occupied);
      expect(result).toEqual({ row: 3, col: 7 });
    });

    it('works with an empty occupied list', () => {
      const result = service.generateFruit(BOARD_SIZE, []);
      expect(result).not.toBeNull();
      expect(typeof result!.row).toBe('number');
      expect(typeof result!.col).toBe('number');
    });

    it('generates different positions across many calls', () => {
      const results = new Set<string>();
      for (let i = 0; i < 30; i++) {
        const p = service.generateFruit(BOARD_SIZE, []);
        results.add(`${p!.row},${p!.col}`);
      }
      expect(results.size).toBeGreaterThan(1);
    });

    it('returns null when the board is completely full', () => {
      const occupied = [];
      for (let r = 0; r < BOARD_SIZE; r++) {
        for (let c = 0; c < BOARD_SIZE; c++) {
          occupied.push({ row: r, col: c });
        }
      }
      expect(service.generateFruit(BOARD_SIZE, occupied)).toBeNull();
    });
  });
});

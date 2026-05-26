import { describe, it, expect, beforeEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { CollisionService } from './collision.service';

describe('CollisionService', () => {
  let service: CollisionService;
  const BOARD_SIZE = 10;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(CollisionService);
  });

  describe('isWallCollision', () => {
    it('returns false for a position inside the grid', () => {
      expect(service.isWallCollision({ row: 5, col: 5 }, BOARD_SIZE)).toBe(false);
    });

    it('returns false for the top-left corner', () => {
      expect(service.isWallCollision({ row: 0, col: 0 }, BOARD_SIZE)).toBe(false);
    });

    it('returns false for the bottom-right corner', () => {
      expect(service.isWallCollision({ row: 9, col: 9 }, BOARD_SIZE)).toBe(false);
    });

    it('returns true when row is -1', () => {
      expect(service.isWallCollision({ row: -1, col: 5 }, BOARD_SIZE)).toBe(true);
    });

    it('returns true when row equals boardSize', () => {
      expect(service.isWallCollision({ row: 10, col: 5 }, BOARD_SIZE)).toBe(true);
    });

    it('returns true when col is -1', () => {
      expect(service.isWallCollision({ row: 5, col: -1 }, BOARD_SIZE)).toBe(true);
    });

    it('returns true when col equals boardSize', () => {
      expect(service.isWallCollision({ row: 5, col: 10 }, BOARD_SIZE)).toBe(true);
    });

    it('returns true when both row and col are out of bounds', () => {
      expect(service.isWallCollision({ row: -1, col: -1 }, BOARD_SIZE)).toBe(true);
    });

    it('works correctly with boardSize = 1', () => {
      expect(service.isWallCollision({ row: 0, col: 0 }, 1)).toBe(false);
      expect(service.isWallCollision({ row: 1, col: 0 }, 1)).toBe(true);
    });
  });

  describe('isSelfCollision', () => {
    it('returns false when snake has only the head (length 1)', () => {
      expect(service.isSelfCollision({ row: 5, col: 5 }, [{ row: 5, col: 5 }])).toBe(false);
    });

    it('returns false when head does not overlap any body segment', () => {
      const snake = [{ row: 5, col: 5 }, { row: 5, col: 4 }, { row: 5, col: 3 }];
      expect(service.isSelfCollision({ row: 5, col: 6 }, snake)).toBe(false);
    });

    it('returns true when new head overlaps the neck (index 1)', () => {
      const snake = [{ row: 5, col: 5 }, { row: 5, col: 4 }, { row: 5, col: 3 }];
      expect(service.isSelfCollision({ row: 5, col: 4 }, snake)).toBe(true);
    });

    it('returns true when new head overlaps a deep body segment', () => {
      const snake = [
        { row: 5, col: 5 }, { row: 5, col: 4 }, { row: 5, col: 3 },
        { row: 6, col: 3 }, { row: 7, col: 3 },
      ];
      expect(service.isSelfCollision({ row: 7, col: 3 }, snake)).toBe(true);
    });

    it('returns false when new head matches only the current head position (index 0)', () => {
      const snake = [{ row: 5, col: 5 }, { row: 5, col: 4 }];
      expect(service.isSelfCollision({ row: 5, col: 5 }, snake)).toBe(false);
    });

    it('returns false for an empty snake', () => {
      expect(service.isSelfCollision({ row: 5, col: 5 }, [])).toBe(false);
    });

    it('returns true for a long snake when new head hits body', () => {
      const snake = Array.from({ length: 10 }, (_, i) => ({ row: 0, col: i }));
      expect(service.isSelfCollision({ row: 0, col: 5 }, snake)).toBe(true);
    });
  });
});

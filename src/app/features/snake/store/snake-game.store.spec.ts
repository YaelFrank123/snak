import { describe, it, expect, beforeEach, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';

import { CollisionService } from '../engine/collision.service';
import { FruitService } from '../engine/fruit.service';
import { SnakeGameStore } from './snake-game.store';

const MOCK_FRUIT  = { row: 0, col: 0 };
const FRUIT_AHEAD = { row: 10, col: 11 }; // directly in front of starting head

describe('SnakeGameStore', () => {
  let store: SnakeGameStore;
  let fruitFn: ReturnType<typeof vi.fn>;
  let wallFn:  ReturnType<typeof vi.fn>;
  let selfFn:  ReturnType<typeof vi.fn>;

  beforeEach(() => {
    vi.spyOn(Storage.prototype, 'getItem').mockReturnValue(null);
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {});

    fruitFn = vi.fn().mockReturnValue(MOCK_FRUIT);
    wallFn  = vi.fn().mockReturnValue(false);
    selfFn  = vi.fn().mockReturnValue(false);

    TestBed.configureTestingModule({
      providers: [
        SnakeGameStore,
        { provide: FruitService,     useValue: { generateFruit: fruitFn } },
        { provide: CollisionService, useValue: { isWallCollision: wallFn, isSelfCollision: selfFn } },
      ],
    });

    store = TestBed.inject(SnakeGameStore);
  });

  // ─── Initial state ───────────────────────────────────────────────

  describe('initial state', () => {
    it('status is idle',       () => expect(store.status()).toBe('idle'));
    it('score is 0',           () => expect(store.score()).toBe(0));
    it('highScore is 0',       () => expect(store.highScore()).toBe(0));
    it('difficulty is medium', () => expect(store.difficulty()).toBe('medium'));
    it('wallMode is solid',    () => expect(store.wallMode()).toBe('solid'));
    it('speedPercent is 0',    () => expect(store.speedPercent()).toBe(0));
    it('fruit is null',        () => expect(store.fruit()).toBeNull());
    it('bonusFruit is null',   () => expect(store.bonusFruit()).toBeNull());
  });

  // ─── setDifficulty ───────────────────────────────────────────────

  describe('setDifficulty', () => {
    it('changes difficulty to easy with correct settings', () => {
      store.setDifficulty('easy');
      expect(store.difficulty()).toBe('easy');
      expect(store.wallMode()).toBe('teleport');
      expect(store.tickIntervalMs()).toBe(200);
    });

    it('changes difficulty to hard with correct settings', () => {
      store.setDifficulty('hard');
      expect(store.difficulty()).toBe('hard');
      expect(store.wallMode()).toBe('solid');
      expect(store.tickIntervalMs()).toBe(100);
    });

    it('does not change difficulty while game is running', () => {
      store.startGame();
      store.setDifficulty('easy');
      expect(store.difficulty()).toBe('medium');
    });

    it('does not change difficulty while game is paused', () => {
      store.startGame();
      store.pauseGame();
      store.setDifficulty('easy');
      expect(store.difficulty()).toBe('medium');
    });
  });

  // ─── startGame ───────────────────────────────────────────────────

  describe('startGame', () => {
    beforeEach(() => store.startGame());

    it('sets status to running',        () => expect(store.status()).toBe('running'));
    it('resets score to 0',             () => expect(store.score()).toBe(0));
    it('resets snake to 3 segments',    () => expect(store.snake().length).toBe(3));
    it('calls generateFruit',           () => expect(fruitFn).toHaveBeenCalled());
    it('sets fruit to generated value', () => expect(store.fruit()).toEqual(MOCK_FRUIT));
    it('clears bonus fruit',            () => expect(store.bonusFruit()).toBeNull());
  });

  // ─── setNextDirection ────────────────────────────────────────────

  describe('setNextDirection', () => {
    beforeEach(() => store.startGame()); // direction starts as 'right'

    it('accepts a 90-degree turn right → up', () => {
      store.setNextDirection('up');
      store.tick();
      expect(store.direction()).toBe('up');
    });

    it('ignores reverse: right → left', () => {
      store.setNextDirection('left');
      store.tick();
      expect(store.direction()).toBe('right');
    });

    it('ignores reverse: up → down', () => {
      store.setNextDirection('up');
      store.tick();
      store.setNextDirection('down');
      store.tick();
      expect(store.direction()).toBe('up');
    });
  });

  // ─── pauseGame / resumeGame ───────────────────────────────────────

  describe('pauseGame', () => {
    it('pauses a running game', () => {
      store.startGame();
      store.pauseGame();
      expect(store.status()).toBe('paused');
    });

    it('does nothing when game is idle', () => {
      store.pauseGame();
      expect(store.status()).toBe('idle');
    });
  });

  describe('resumeGame', () => {
    it('resumes a paused game', () => {
      store.startGame();
      store.pauseGame();
      store.resumeGame();
      expect(store.status()).toBe('running');
    });

    it('does nothing when game is not paused', () => {
      store.startGame();
      store.resumeGame();
      expect(store.status()).toBe('running');
    });
  });

  // ─── tick — basic movement ────────────────────────────────────────

  describe('tick — movement', () => {
    beforeEach(() => store.startGame());

    it('does nothing when status is paused', () => {
      store.pauseGame();
      const snakeBefore = [...store.snake()];
      store.tick();
      expect(store.snake()).toEqual(snakeBefore);
    });

    it('moves head right by one column', () => {
      store.tick();
      expect(store.snake()[0]).toEqual({ row: 10, col: 11 });
    });

    it('previous head becomes neck after tick', () => {
      store.tick();
      expect(store.snake()[1]).toEqual({ row: 10, col: 10 });
    });

    it('removes the tail on a normal tick', () => {
      store.tick();
      const hasTail = store.snake().some(s => s.row === 10 && s.col === 8);
      expect(hasTail).toBe(false);
    });

    it('applies nextDirection at start of tick', () => {
      store.setNextDirection('up');
      store.tick();
      expect(store.direction()).toBe('up');
      expect(store.snake()[0]).toEqual({ row: 9, col: 10 });
    });
  });

  // ─── tick — wall collision ────────────────────────────────────────

  describe('tick — wall collision', () => {
    it('sets status to gameOver on wall hit', () => {
      wallFn.mockReturnValue(true);
      store.startGame();
      store.tick();
      expect(store.status()).toBe('gameOver');
    });

    it('skips wall check in teleport (easy) mode', () => {
      store.setDifficulty('easy');
      store.startGame();
      store.tick();
      expect(wallFn).not.toHaveBeenCalled();
      expect(store.status()).toBe('running');
    });

    it('wraps head to opposite side in teleport mode', () => {
      store.setDifficulty('easy');
      store.startGame();
      for (let i = 0; i < 9; i++) store.tick(); // head reaches col 19
      store.tick(); // wraps to col 0
      expect(store.snake()[0].col).toBe(0);
      expect(store.status()).toBe('running');
    });
  });

  // ─── tick — self collision ─────────────────────────────────────────

  describe('tick — self collision', () => {
    it('sets status to gameOver on self collision', () => {
      store.startGame();
      selfFn.mockReturnValue(true);
      store.tick();
      expect(store.status()).toBe('gameOver');
    });
  });

  // ─── tick — fruit collection ──────────────────────────────────────

  describe('tick — fruit collection', () => {
    beforeEach(() => {
      fruitFn.mockReturnValueOnce(FRUIT_AHEAD).mockReturnValue(MOCK_FRUIT);
      vi.spyOn(Math, 'random').mockReturnValue(0.9); // prevent bonus
      store.startGame();
    });

    it('increments score by 1 when fruit eaten', () => {
      store.tick();
      expect(store.score()).toBe(1);
    });

    it('grows the snake when fruit eaten', () => {
      store.tick();
      expect(store.snake().length).toBe(4);
    });

    it('spawns a new fruit after eating', () => {
      store.tick();
      expect(store.fruit()).toEqual(MOCK_FRUIT);
    });

    it('decreases tickIntervalMs by 5 after eating', () => {
      const before = store.tickIntervalMs();
      store.tick();
      expect(store.tickIntervalMs()).toBe(before - 5);
    });

    it('clamps tickIntervalMs at 50ms minimum', () => {
      fruitFn.mockImplementation(() => FRUIT_AHEAD);
      for (let i = 0; i < 30; i++) store.tick();
      expect(store.tickIntervalMs()).toBeGreaterThanOrEqual(50);
    });
  });

  // ─── tick — fruit expiry ──────────────────────────────────────────

  describe('tick — fruit expiry', () => {
    it('does not award score when fruit expires without being eaten', () => {
      vi.spyOn(Math, 'random').mockReturnValue(0.9);
      store.startGame(); // medium: 60-tick expiry

      for (let i = 0; i < 61; i++) store.tick();
      expect(store.score()).toBe(0);
    });

    it('spawns a new fruit when old one expires', () => {
      fruitFn.mockReturnValueOnce(MOCK_FRUIT).mockReturnValue({ row: 1, col: 0 });
      vi.spyOn(Math, 'random').mockReturnValue(0.9);
      store.startGame();

      for (let i = 0; i < 61; i++) store.tick();
      expect(store.fruit()).toEqual({ row: 1, col: 0 });
    });

    it('fruit never expires in easy mode', () => {
      store.setDifficulty('easy');
      store.startGame();
      const callsAtStart = fruitFn.mock.calls.length;

      for (let i = 0; i < 100; i++) store.tick();
      expect(fruitFn.mock.calls.length).toBe(callsAtStart);
    });
  });

  // ─── tick — bonus fruit ───────────────────────────────────────────

  describe('tick — bonus fruit', () => {
    it('spawns bonus fruit when regular fruit is eaten and random < 0.35', () => {
      fruitFn.mockReturnValueOnce(FRUIT_AHEAD).mockReturnValue(MOCK_FRUIT);
      vi.spyOn(Math, 'random').mockReturnValue(0.1);
      store.startGame();
      store.tick();
      expect(store.bonusFruit()).not.toBeNull();
    });

    it('does not spawn bonus fruit when random >= 0.35', () => {
      fruitFn.mockReturnValueOnce(FRUIT_AHEAD).mockReturnValue(MOCK_FRUIT);
      vi.spyOn(Math, 'random').mockReturnValue(0.9);
      store.startGame();
      store.tick();
      expect(store.bonusFruit()).toBeNull();
    });

    it('clears bonus fruit after 20 ticks', () => {
      fruitFn.mockReturnValueOnce(FRUIT_AHEAD).mockReturnValue(MOCK_FRUIT);
      vi.spyOn(Math, 'random').mockReturnValue(0.1);
      store.startGame();
      store.tick(); // eat regular → bonus spawns

      vi.spyOn(Math, 'random').mockReturnValue(0.9); // no more bonus spawns
      for (let i = 0; i < 21; i++) store.tick();
      expect(store.bonusFruit()).toBeNull();
    });

    it('awards BONUS_FRUIT_SCORE points when bonus fruit is eaten', () => {
      // tick 1: eat regular fruit at (10,11) → score 1; bonus spawns at (10,12)
      // tick 2: eat bonus fruit at (10,12)  → score 1 + 3 = 4
      fruitFn
        .mockReturnValueOnce(FRUIT_AHEAD)       // startGame → regular fruit
        .mockReturnValueOnce(MOCK_FRUIT)         // after eating → new regular fruit
        .mockReturnValueOnce({ row: 10, col: 12 }); // bonus fruit spawn position
      vi.spyOn(Math, 'random').mockReturnValue(0.1); // always spawn bonus
      store.startGame();
      store.tick(); // eats regular, bonus spawns at (10,12)

      vi.spyOn(Math, 'random').mockReturnValue(0.9); // no second bonus
      store.tick(); // head moves to (10,12), eats bonus
      expect(store.score()).toBe(4);
    });

    it('includes the bonus fruit position in the occupied list when regenerating regular fruit', () => {
      // tick 1: eat regular at FRUIT_AHEAD → bonus spawns at bonusPos
      // tick 2: eat regular at nextRegularPos → new regular spawned; bonusPos must be excluded
      const bonusPos   = { row: 3, col: 7 };
      const nextRegPos = { row: 10, col: 12 }; // head lands here on tick 2 (still moving right)
      fruitFn
        .mockReturnValueOnce(FRUIT_AHEAD)      // startGame
        .mockReturnValueOnce(nextRegPos)       // new regular after tick-1 eat
        .mockReturnValueOnce(bonusPos)         // bonus fruit spawn
        .mockReturnValue(MOCK_FRUIT);          // regular after tick-2 eat

      vi.spyOn(Math, 'random').mockReturnValue(0.1);
      store.startGame();
      store.tick(); // eat FRUIT_AHEAD, bonus spawns at bonusPos

      fruitFn.mockClear();
      store.tick(); // eat nextRegPos (regular), regenerate regular fruit

      // First generateFruit call of tick 2 should include bonusPos in occupied list
      const occupied = fruitFn.mock.calls[0][1] as Array<{ row: number; col: number }>;
      expect(occupied.some(p => p.row === bonusPos.row && p.col === bonusPos.col)).toBe(true);
    });
  });

  // ─── fruitWarning / bonusFruitWarning ─────────────────────────────

  describe('fruitWarning', () => {
    it('is false at game start (well above warning threshold)', () => {
      store.startGame(); // medium: 60-tick expiry
      expect(store.fruitWarning()).toBe(false);
    });

    it('becomes true when fruitExpiresInTicks reaches the warning threshold', () => {
      vi.spyOn(Math, 'random').mockReturnValue(0.9);
      store.startGame(); // medium: 60-tick expiry
      for (let i = 0; i < 46; i++) store.tick(); // 60 - 46 = 14 ticks left → warning at ≤15
      expect(store.fruitWarning()).toBe(true);
    });

    it('is false in easy mode (fruit never expires)', () => {
      store.setDifficulty('easy');
      store.startGame();
      for (let i = 0; i < 100; i++) store.tick();
      expect(store.fruitWarning()).toBe(false);
    });
  });

  describe('bonusFruitWarning', () => {
    it('is false when no bonus fruit is present', () => {
      store.startGame();
      expect(store.bonusFruitWarning()).toBe(false);
    });

    it('becomes true when bonusFruitExpiresInTicks reaches the warning threshold', () => {
      fruitFn.mockReturnValueOnce(FRUIT_AHEAD).mockReturnValue(MOCK_FRUIT);
      vi.spyOn(Math, 'random').mockReturnValue(0.1); // spawn bonus
      store.startGame();
      store.tick(); // eat → bonus spawns with 20 ticks (BONUS_FRUIT_EXPIRY_TICKS)

      vi.spyOn(Math, 'random').mockReturnValue(0.9);
      for (let i = 0; i < 13; i++) store.tick(); // 20 - 13 = 7 ticks left → warning at ≤8
      expect(store.bonusFruitWarning()).toBe(true);
    });
  });

  // ─── highScore ────────────────────────────────────────────────────

  describe('highScore', () => {
    it('updates highScore when score exceeds previous best', () => {
      fruitFn.mockReturnValueOnce(FRUIT_AHEAD).mockReturnValue(MOCK_FRUIT);
      vi.spyOn(Math, 'random').mockReturnValue(0.9);
      store.startGame();
      store.tick(); // score = 1
      wallFn.mockReturnValue(true);
      store.tick(); // gameOver
      expect(store.highScore()).toBe(1);
    });

    it('persists highScore to localStorage', () => {
      fruitFn.mockReturnValueOnce(FRUIT_AHEAD).mockReturnValue(MOCK_FRUIT);
      vi.spyOn(Math, 'random').mockReturnValue(0.9);
      store.startGame();
      store.tick();
      wallFn.mockReturnValue(true);
      store.tick();
      expect(localStorage.setItem).toHaveBeenCalledWith('snake-high-score', '1');
    });

    it('does not lower highScore if new score is less', () => {
      fruitFn.mockReturnValueOnce(FRUIT_AHEAD).mockReturnValue(MOCK_FRUIT);
      vi.spyOn(Math, 'random').mockReturnValue(0.9);
      store.startGame();
      store.tick(); // score = 1
      wallFn.mockReturnValue(true);
      store.tick(); // gameOver, highScore = 1

      wallFn.mockReturnValue(false);
      fruitFn.mockReturnValue(MOCK_FRUIT);
      store.startGame();
      wallFn.mockReturnValue(true);
      store.tick(); // gameOver with score = 0
      expect(store.highScore()).toBe(1);
    });

    it('treats a corrupted (non-numeric) localStorage value as 0', () => {
      vi.spyOn(Storage.prototype, 'getItem').mockReturnValue('not-a-number');
      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        providers: [
          SnakeGameStore,
          { provide: FruitService,     useValue: { generateFruit: fruitFn } },
          { provide: CollisionService, useValue: { isWallCollision: wallFn, isSelfCollision: selfFn } },
        ],
      });
      expect(TestBed.inject(SnakeGameStore).highScore()).toBe(0);
    });

    it('loads highScore from localStorage on construction', () => {
      vi.spyOn(Storage.prototype, 'getItem').mockReturnValue('42');
      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        providers: [
          SnakeGameStore,
          { provide: FruitService,     useValue: { generateFruit: fruitFn } },
          { provide: CollisionService, useValue: { isWallCollision: wallFn, isSelfCollision: selfFn } },
        ],
      });
      const freshStore = TestBed.inject(SnakeGameStore);
      expect(freshStore.highScore()).toBe(42);
    });

    it('handles localStorage read failure gracefully', () => {
      vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('SecurityError'); });
      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        providers: [
          SnakeGameStore,
          { provide: FruitService,     useValue: { generateFruit: fruitFn } },
          { provide: CollisionService, useValue: { isWallCollision: wallFn, isSelfCollision: selfFn } },
        ],
      });
      expect(() => TestBed.inject(SnakeGameStore)).not.toThrow();
    });

    it('handles localStorage write failure gracefully', () => {
      vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('QuotaExceeded'); });
      fruitFn.mockReturnValueOnce(FRUIT_AHEAD).mockReturnValue(MOCK_FRUIT);
      vi.spyOn(Math, 'random').mockReturnValue(0.9);
      store.startGame();
      store.tick();
      wallFn.mockReturnValue(true);
      expect(() => store.tick()).not.toThrow();
    });
  });

  // ─── speedPercent ─────────────────────────────────────────────────

  describe('speedPercent', () => {
    it('is 0% at the start of a game (no fruits eaten)', () => {
      store.startGame();
      expect(store.speedPercent()).toBe(0);
    });

    it('increases after eating a fruit', () => {
      fruitFn.mockReturnValueOnce(FRUIT_AHEAD).mockReturnValue(MOCK_FRUIT);
      vi.spyOn(Math, 'random').mockReturnValue(0.9);
      store.startGame();
      store.tick();
      expect(store.speedPercent()).toBeGreaterThan(0);
    });

    it('reaches 100% after eating enough fruits to hit max speed (medium: 20 fruits)', () => {
      // generateFruit is called inside tick() BEFORE _state.update(), so store.snake() is stale.
      // Use a counter: call #N should return the position the head will reach on tick #(N-1).
      // startGame call #1 → fruit at col:11 (head moves there on tick 1)
      // tick 1 call #2 → fruit at col:12 (head moves there on tick 2), etc.
      let callCount = 0;
      fruitFn.mockImplementation(() => {
        callCount++;
        return { row: 10, col: 10 + callCount };
      });
      vi.spyOn(Math, 'random').mockReturnValue(0.9); // disable bonus fruit
      store.startGame();

      for (let i = 0; i < 20; i++) store.tick(); // 150 - 20*5 = 50ms = min speed
      expect(store.speedPercent()).toBe(100);
    });
  });
});

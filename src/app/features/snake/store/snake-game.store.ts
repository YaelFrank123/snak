import { Injectable, computed, inject, signal } from '@angular/core';

import { CollisionService, FruitService } from '../engine';
import { Difficulty, GameState, initialGameState, type Direction } from '../models';
import { isReverseDirection, movePosition, positionsEqual, wrapPosition } from '../utils';
import {
  BONUS_FRUIT_EXPIRY_TICKS,
  BONUS_FRUIT_SCORE,
  BONUS_FRUIT_SPAWN_CHANCE,
  BONUS_FRUIT_WARNING_TICKS,
  FRUIT_WARNING_TICKS,
  HIGH_SCORE_KEY,
  MIN_TICK_INTERVAL_MS,
  SPEED_INCREMENT_MS,
} from '../constants';

const DIFFICULTY_SETTINGS: Record<
  Difficulty,
  Pick<GameState, 'tickIntervalMs' | 'wallMode' | 'fruitExpiresInTicks'>
> = {
  easy:   { tickIntervalMs: 200, wallMode: 'teleport', fruitExpiresInTicks: null },
  medium: { tickIntervalMs: 150, wallMode: 'solid',    fruitExpiresInTicks: 60 },
  hard:   { tickIntervalMs: 100, wallMode: 'solid',    fruitExpiresInTicks: 30 },
};

@Injectable()
export class SnakeGameStore {
  private readonly collision = inject(CollisionService);
  private readonly fruitService = inject(FruitService);

  private readonly _state = signal<GameState>(initialGameState);
  private readonly _highScore = signal<number>(this.loadHighScore());

  readonly boardSize      = computed(() => this._state().boardSize);
  readonly snake          = computed(() => this._state().snake);
  readonly fruit          = computed(() => this._state().fruit);
  readonly bonusFruit     = computed(() => this._state().bonusFruit);
  readonly score          = computed(() => this._state().score);
  readonly status         = computed(() => this._state().status);
  readonly tickIntervalMs = computed(() => this._state().tickIntervalMs);
  readonly direction      = computed(() => this._state().direction);
  readonly difficulty     = computed(() => this._state().difficulty);
  readonly wallMode       = computed(() => this._state().wallMode);
  readonly highScore      = computed(() => this._highScore());

  readonly fruitWarning = computed(() => {
    const ticks = this._state().fruitExpiresInTicks;
    return ticks !== null && ticks <= FRUIT_WARNING_TICKS;
  });

  readonly bonusFruitWarning = computed(() => {
    const ticks = this._state().bonusFruitExpiresInTicks;
    return ticks !== null && ticks <= BONUS_FRUIT_WARNING_TICKS;
  });

  /** 0–100: how much the game has accelerated from starting speed toward min speed. */
  readonly speedPercent = computed(() => {
    const s = this._state();
    const initial = DIFFICULTY_SETTINGS[s.difficulty].tickIntervalMs;
    const range = initial - MIN_TICK_INTERVAL_MS;
    if (range <= 0) return 100;
    return Math.round(((initial - s.tickIntervalMs) / range) * 100);
  });

  setDifficulty(difficulty: Difficulty): void {
    const { status } = this._state();
    if (status === 'running' || status === 'paused') return;
    this._state.update((s) => ({ ...s, difficulty, ...DIFFICULTY_SETTINGS[difficulty] }));
  }

  startGame(): void {
    const { difficulty } = this._state();
    const settings = DIFFICULTY_SETTINGS[difficulty];
    const state: GameState = {
      ...initialGameState,
      difficulty,
      ...settings,
      status: 'running',
    };
    state.fruit = this.fruitService.generateFruit(state.boardSize, state.snake);
    this._state.set(state);
  }

  setNextDirection(next: Direction): void {
    if (isReverseDirection(this._state().nextDirection, next)) return;
    this._state.update((s) => ({ ...s, nextDirection: next }));
  }

  pauseGame(): void {
    if (this._state().status !== 'running') return;
    this._state.update((s) => ({ ...s, status: 'paused' }));
  }

  resumeGame(): void {
    if (this._state().status !== 'paused') return;
    this._state.update((s) => ({ ...s, status: 'running' }));
  }

  tick(): void {
    const s = this._state();
    if (s.status !== 'running') return;

    const direction = s.nextDirection;
    let head = movePosition(s.snake[0], direction);

    if (s.wallMode === 'teleport') {
      head = wrapPosition(head, s.boardSize);
    } else if (this.collision.isWallCollision(head, s.boardSize)) {
      this.triggerGameOver(s.score);
      return;
    }

    if (this.collision.isSelfCollision(head, s.snake)) {
      this.triggerGameOver(s.score);
      return;
    }

    const atesFruit      = s.fruit !== null && positionsEqual(head, s.fruit);
    const atesBonusFruit = s.bonusFruit !== null && positionsEqual(head, s.bonusFruit);

    const newSnake = (atesFruit || atesBonusFruit)
      ? [head, ...s.snake]
      : [head, ...s.snake.slice(0, -1)];

    const newScore = s.score + (atesFruit ? 1 : 0) + (atesBonusFruit ? BONUS_FRUIT_SCORE : 0);

    // Bonus fruit tick-down (computed early so we can use it when spawning regular fruit)
    let bonusFruitExpiresInTicks = s.bonusFruitExpiresInTicks !== null
      ? s.bonusFruitExpiresInTicks - 1
      : null;
    const bonusFruitExpired = bonusFruitExpiresInTicks !== null && bonusFruitExpiresInTicks <= 0;

    // Regular fruit expiry
    let fruitExpiresInTicks = s.fruitExpiresInTicks !== null ? s.fruitExpiresInTicks - 1 : null;
    const fruitExpired = fruitExpiresInTicks !== null && fruitExpiresInTicks <= 0;
    const spawnNewFruit = atesFruit || fruitExpired;
    // Exclude the bonus fruit from the occupied list so the two fruits never share a cell
    const bonusFruitStillActive = !atesBonusFruit && !bonusFruitExpired && s.bonusFruit !== null;
    const newFruit = spawnNewFruit
      ? this.fruitService.generateFruit(
          s.boardSize,
          bonusFruitStillActive ? [...newSnake, s.bonusFruit!] : newSnake,
        )
      : s.fruit;
    if (spawnNewFruit) {
      fruitExpiresInTicks = DIFFICULTY_SETTINGS[s.difficulty].fruitExpiresInTicks;
    }
    const shouldSpawnBonus =
      atesFruit && s.bonusFruit === null && Math.random() < BONUS_FRUIT_SPAWN_CHANCE;

    let newBonusFruit = s.bonusFruit;
    if (atesBonusFruit || bonusFruitExpired) {
      newBonusFruit = null;
      bonusFruitExpiresInTicks = null;
    } else if (shouldSpawnBonus) {
      const occupied = newFruit ? [...newSnake, newFruit] : newSnake;
      newBonusFruit = this.fruitService.generateFruit(s.boardSize, occupied);
      bonusFruitExpiresInTicks = BONUS_FRUIT_EXPIRY_TICKS;
    }

    const newTickInterval = atesFruit
      ? Math.max(MIN_TICK_INTERVAL_MS, s.tickIntervalMs - SPEED_INCREMENT_MS)
      : s.tickIntervalMs;

    this._state.update((st) => ({
      ...st,
      snake: newSnake,
      direction,
      fruit: newFruit,
      fruitExpiresInTicks,
      bonusFruit: newBonusFruit,
      bonusFruitExpiresInTicks,
      score: newScore,
      tickIntervalMs: newTickInterval,
    }));
  }

  private triggerGameOver(finalScore: number): void {
    if (finalScore > this._highScore()) {
      this._highScore.set(finalScore);
      this.saveHighScore(finalScore);
    }
    this._state.update((s) => ({ ...s, status: 'gameOver' }));
  }

  private loadHighScore(): number {
    try {
      const stored = localStorage.getItem(HIGH_SCORE_KEY);
      if (stored === null) return 0;
      const parsed = parseInt(stored, 10);
      return isNaN(parsed) ? 0 : parsed;
    } catch {
      return 0;
    }
  }

  private saveHighScore(score: number): void {
    try {
      localStorage.setItem(HIGH_SCORE_KEY, score.toString());
    } catch {
      // localStorage unavailable (private mode / SSR) — silently ignore
    }
  }
}

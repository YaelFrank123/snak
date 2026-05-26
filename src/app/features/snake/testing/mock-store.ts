import { signal } from '@angular/core';
import { GameStatus } from '../models';

/**
 * Creates a fully-typed mock SnakeGameStore backed by writable signals.
 * Use the `_` prefixed setters in tests to drive state changes.
 */
export function createMockStore() {
  const boardSize      = signal(5);
  const snake          = signal([{ row: 2, col: 2 }]);
  const fruit          = signal<{ row: number; col: number } | null>({ row: 0, col: 0 });
  const bonusFruit     = signal<{ row: number; col: number } | null>(null);
  const fruitWarning   = signal(false);
  const bonusFruitWarning = signal(false);
  const wallMode       = signal<'solid' | 'teleport'>('solid');
  const score          = signal(0);
  const highScore      = signal(0);
  const status         = signal<GameStatus>('idle');
  const speedPercent   = signal(0);
  const direction      = signal<'up' | 'down' | 'left' | 'right'>('right');
  const difficulty     = signal<'easy' | 'medium' | 'hard'>('medium');
  const tickIntervalMs = signal(150);

  return {
    boardSize:          boardSize.asReadonly(),
    snake:              snake.asReadonly(),
    fruit:              fruit.asReadonly(),
    bonusFruit:         bonusFruit.asReadonly(),
    fruitWarning:       fruitWarning.asReadonly(),
    bonusFruitWarning:  bonusFruitWarning.asReadonly(),
    wallMode:           wallMode.asReadonly(),
    score:              score.asReadonly(),
    highScore:          highScore.asReadonly(),
    status:             status.asReadonly(),
    speedPercent:       speedPercent.asReadonly(),
    direction:          direction.asReadonly(),
    difficulty:         difficulty.asReadonly(),
    tickIntervalMs:     tickIntervalMs.asReadonly(),

    startGame:        () => { status.set('running'); score.set(0); },
    pauseGame:        () => { if (status() === 'running') status.set('paused'); },
    resumeGame:       () => { if (status() === 'paused') status.set('running'); },
    setNextDirection: () => {},
    setDifficulty:    () => {},
    tick:             () => {},

    // Writable backdoors for test control
    _status:      status,
    _score:       score,
    _highScore:   highScore,
    _speedPercent: speedPercent,
    _wallMode:    wallMode,
    _snake:       snake,
    _fruit:       fruit,
    _boardSize:   boardSize,
  };
}

export type MockStore = ReturnType<typeof createMockStore>;

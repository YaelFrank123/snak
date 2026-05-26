export interface Position {
  row: number;
  col: number;
}

export type Direction = 'up' | 'down' | 'left' | 'right';

export type GameStatus = 'idle' | 'running' | 'paused' | 'gameOver';

export type Difficulty = 'easy' | 'medium' | 'hard';

/** solid = walls kill | teleport = snake wraps to the other side */
export type WallMode = 'solid' | 'teleport';

export interface GameState {
  boardSize: number;
  snake: Position[];
  direction: Direction;
  nextDirection: Direction;
  fruit: Position | null;
  /** Ticks remaining before current fruit disappears. null = never expires. */
  fruitExpiresInTicks: number | null;
  /** Gold bonus fruit — appears randomly, worth 3 pts, short expiry. */
  bonusFruit: Position | null;
  bonusFruitExpiresInTicks: number | null;
  score: number;
  status: GameStatus;
  tickIntervalMs: number;
  difficulty: Difficulty;
  wallMode: WallMode;
}

export const initialGameState: GameState = {
  boardSize: 20,
  snake: [
    { row: 10, col: 10 },
    { row: 10, col: 9 },
    { row: 10, col: 8 },
  ],
  direction: 'right',
  nextDirection: 'right',
  fruit: null,
  fruitExpiresInTicks: 60,
  bonusFruit: null,
  bonusFruitExpiresInTicks: null,
  score: 0,
  status: 'idle',
  tickIntervalMs: 150,
  difficulty: 'medium',
  wallMode: 'solid',
};

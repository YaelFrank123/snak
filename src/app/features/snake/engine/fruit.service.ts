import { Injectable } from '@angular/core';

import { Position } from '../models/snake.models';
import { positionsEqual } from '../utils/grid.utils';

@Injectable({ providedIn: 'root' })
export class FruitService {
  /**
   * Returns a random free cell on the board, or `null` if every cell is occupied.
   * Uses a collect-then-pick strategy so it never loops more than boardSize² times
   * and terminates immediately on a full board.
   */
  generateFruit(boardSize: number, occupied: Position[]): Position | null {
    const occupiedSet = new Set(occupied.map((p) => `${p.row},${p.col}`));
    const free: Position[] = [];

    for (let r = 0; r < boardSize; r++) {
      for (let c = 0; c < boardSize; c++) {
        if (!occupiedSet.has(`${r},${c}`)) free.push({ row: r, col: c });
      }
    }

    if (free.length === 0) return null;
    return free[Math.floor(Math.random() * free.length)];
  }
}

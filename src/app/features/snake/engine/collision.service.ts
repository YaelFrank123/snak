import { Injectable } from '@angular/core';

import { Position } from '../models/snake.models';
import { isOutOfBounds, positionsEqual } from '../utils/grid.utils';

@Injectable({ providedIn: 'root' })
export class CollisionService {
  isWallCollision(head: Position, boardSize: number): boolean {
    return isOutOfBounds(head, boardSize);
  }

  /** Checks if the head overlaps any segment of the body (excludes head itself at index 0). */
  isSelfCollision(head: Position, snake: Position[]): boolean {
    return snake.slice(1).some((segment) => positionsEqual(head, segment));
  }
}

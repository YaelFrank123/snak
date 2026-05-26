import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';

import { SnakeGameStore } from '../../store';
import { buildGrid } from '../../utils';

@Component({
  selector: 'app-game-board',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './game-board.component.html',
  styleUrl: './game-board.component.scss',
})
export class GameBoardComponent {
  protected readonly store = inject(SnakeGameStore);

  readonly grid = computed(() =>
    buildGrid(
      this.store.boardSize(),
      this.store.snake(),
      this.store.fruit(),
      this.store.fruitWarning(),
      this.store.bonusFruit(),
      this.store.bonusFruitWarning(),
    ),
  );
}

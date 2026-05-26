import { ChangeDetectionStrategy, Component, OnDestroy, effect, inject, signal, untracked } from '@angular/core';

import { CollisionService, FruitService, GameLoopService } from '../../engine';
import { Difficulty } from '../../models';
import { SnakeGameStore } from '../../store';
import { KeyboardControlsDirective } from '../../directives/keyboard-controls.directive';
import { SwipeControlsDirective } from '../../directives/swipe-controls.directive';
import { GameBoardComponent } from '../game-board/game-board.component';
import { ScorePanelComponent } from '../score-panel/score-panel.component';
import { StartButtonComponent } from '../start-button/start-button.component';


@Component({
  selector: 'app-snake-game',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [SnakeGameStore, GameLoopService, CollisionService, FruitService],
  imports: [
    GameBoardComponent,
    ScorePanelComponent,
    StartButtonComponent,
    KeyboardControlsDirective,
    SwipeControlsDirective,
  ],
  templateUrl: './snake-game.component.html',
  styleUrl: './snake-game.component.scss',
})
export class SnakeGameComponent implements OnDestroy {
  protected readonly store = inject(SnakeGameStore);
  private readonly gameLoop = inject(GameLoopService);

  protected readonly difficulties: Difficulty[] = ['easy', 'medium', 'hard'];
  protected readonly countdown = signal<number | null>(null);

  private countdownTimer: ReturnType<typeof setInterval> | null = null;

  constructor() {
    effect(() => {
      const status = this.store.status();
      untracked(() => {
        if (status === 'running') this.gameLoop.start();
        else this.gameLoop.stop();
      });
    });
  }

  onStart(): void {
    this.clearCountdown();
    let count = 3;
    this.countdown.set(count);

    this.countdownTimer = setInterval(() => {
      count--;
      if (count <= 0) {
        this.clearCountdown();
        this.store.startGame();
      } else {
        this.countdown.set(count);
      }
    }, 1000);
  }

  private clearCountdown(): void {
    if (this.countdownTimer !== null) {
      clearInterval(this.countdownTimer);
      this.countdownTimer = null;
    }
    this.countdown.set(null);
  }

  ngOnDestroy(): void {
    this.clearCountdown();
    this.gameLoop.stop();
  }
}

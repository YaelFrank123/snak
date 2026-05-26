import { Directive, HostListener, inject } from '@angular/core';

import { Direction } from '../models';
import { SnakeGameStore } from '../store';

const KEY_TO_DIRECTION: Record<string, Direction> = {
  ArrowUp: 'up',
  ArrowDown: 'down',
  ArrowLeft: 'left',
  ArrowRight: 'right',
};

@Directive({
  selector: '[appKeyboardControls]',
  standalone: true,
})
export class KeyboardControlsDirective {
  private readonly store = inject(SnakeGameStore);

  @HostListener('window:keydown', ['$event'])
  onKeyDown(event: KeyboardEvent): void {
    const direction = KEY_TO_DIRECTION[event.key];

    if (direction) {
      event.preventDefault();
      this.store.setNextDirection(direction);
      return;
    }

    if (event.key === ' ') {
      event.preventDefault();
      const status = this.store.status();
      if (status === 'running') this.store.pauseGame();
      else if (status === 'paused') this.store.resumeGame();
    }
  }
}

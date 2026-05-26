import { ChangeDetectionStrategy, Component, EventEmitter, Output, inject } from '@angular/core';

import { SnakeGameStore } from '../../store';

@Component({
  selector: 'app-start-button',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './start-button.component.html',
  styleUrl: './start-button.component.scss',
})
export class StartButtonComponent {
  @Output() clicked = new EventEmitter<void>();

  protected readonly store = inject(SnakeGameStore);

  get label(): string {
    return this.store.status() === 'gameOver' ? 'RESTART' : 'START';
  }
}

import { ChangeDetectionStrategy, Component, OnDestroy, effect, inject, signal } from '@angular/core';

import { SnakeGameStore } from '../../store';

@Component({
  selector: 'app-score-panel',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './score-panel.component.html',
  styleUrl: './score-panel.component.scss',
})
export class ScorePanelComponent implements OnDestroy {
  protected readonly store = inject(SnakeGameStore);
  protected readonly scoreBump = signal(false);

  private prevScore = 0;
  private bumpTimer: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    effect(() => {
      const score = this.store.score();
      if (score < this.prevScore) {
        // Score dropped — new game started; reset the baseline so bumps work again
        this.prevScore = 0;
      }
      if (score > this.prevScore) {
        this.prevScore = score;
        this.scoreBump.set(true);
        if (this.bumpTimer !== null) clearTimeout(this.bumpTimer);
        this.bumpTimer = setTimeout(() => this.scoreBump.set(false), 350);
      }
    });
  }

  ngOnDestroy(): void {
    if (this.bumpTimer !== null) clearTimeout(this.bumpTimer);
  }
}

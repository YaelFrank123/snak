import { Injectable, OnDestroy, inject } from '@angular/core';

import { SnakeGameStore } from '../store';

@Injectable()
export class GameLoopService implements OnDestroy {
  private readonly store = inject(SnakeGameStore);
  private intervalId: ReturnType<typeof setInterval> | null = null;

  start(): void {
    this.stop();
    const interval = this.store.tickIntervalMs();

    this.intervalId = setInterval(() => {
      const prevInterval = this.store.tickIntervalMs();
      this.store.tick();

      // Restart with new interval if the game sped up after eating a fruit
      if (this.store.tickIntervalMs() !== prevInterval) {
        this.start();
      }
    }, interval);
  }

  stop(): void {
    if (this.intervalId !== null) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }

  ngOnDestroy(): void {
    this.stop();
  }
}

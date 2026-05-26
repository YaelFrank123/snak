import { Directive, HostListener, inject } from '@angular/core';

import { SnakeGameStore } from '../store';

const MIN_SWIPE_PX = 30;

@Directive({
  selector: '[appSwipeControls]',
  standalone: true,
})
export class SwipeControlsDirective {
  private readonly store = inject(SnakeGameStore);
  private startX = 0;
  private startY = 0;

  @HostListener('touchstart', ['$event'])
  onTouchStart(e: TouchEvent): void {
    this.startX = e.changedTouches[0].clientX;
    this.startY = e.changedTouches[0].clientY;
  }

  @HostListener('touchend', ['$event'])
  onTouchEnd(e: TouchEvent): void {
    const dx = e.changedTouches[0].clientX - this.startX;
    const dy = e.changedTouches[0].clientY - this.startY;

    if (Math.abs(dx) < MIN_SWIPE_PX && Math.abs(dy) < MIN_SWIPE_PX) return;

    if (Math.abs(dx) > Math.abs(dy)) {
      this.store.setNextDirection(dx > 0 ? 'right' : 'left');
    } else {
      this.store.setNextDirection(dy > 0 ? 'down' : 'up');
    }
  }
}

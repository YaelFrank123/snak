import { describe, it, expect, beforeEach, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { Component } from '@angular/core';

import { SwipeControlsDirective } from './swipe-controls.directive';
import { SnakeGameStore } from '../store';
import { createMockStore } from '../testing/mock-store';

@Component({
  selector: 'test-host',
  standalone: true,
  imports: [SwipeControlsDirective],
  template: '<div appSwipeControls></div>',
})
class TestHostComponent {}

function makeTouch(x: number, y: number): Touch {
  return { clientX: x, clientY: y, identifier: 0 } as Touch;
}

function swipe(el: Element, startX: number, startY: number, endX: number, endY: number): void {
  el.dispatchEvent(new TouchEvent('touchstart', {
    changedTouches: [makeTouch(startX, startY)],
    bubbles: true,
  }));
  el.dispatchEvent(new TouchEvent('touchend', {
    changedTouches: [makeTouch(endX, endY)],
    bubbles: true,
  }));
}

describe('SwipeControlsDirective', () => {
  let store: ReturnType<typeof createMockStore>;
  let hostEl: Element;

  beforeEach(() => {
    store = createMockStore();
    vi.spyOn(store, 'setNextDirection');

    TestBed.configureTestingModule({
      imports: [TestHostComponent],
      providers: [{ provide: SnakeGameStore, useValue: store }],
    });

    const fixture = TestBed.createComponent(TestHostComponent);
    fixture.detectChanges();
    hostEl = fixture.nativeElement.querySelector('div');
  });

  // ─── Direction detection ──────────────────────────────────────

  it('calls setNextDirection("right") on rightward swipe', () => {
    swipe(hostEl, 0, 0, 80, 0);
    expect(store.setNextDirection).toHaveBeenCalledWith('right');
  });

  it('calls setNextDirection("left") on leftward swipe', () => {
    swipe(hostEl, 80, 0, 0, 0);
    expect(store.setNextDirection).toHaveBeenCalledWith('left');
  });

  it('calls setNextDirection("down") on downward swipe', () => {
    swipe(hostEl, 0, 0, 0, 80);
    expect(store.setNextDirection).toHaveBeenCalledWith('down');
  });

  it('calls setNextDirection("up") on upward swipe', () => {
    swipe(hostEl, 0, 80, 0, 0);
    expect(store.setNextDirection).toHaveBeenCalledWith('up');
  });

  // ─── Diagonal swipes — dominant axis wins ────────────────────

  it('uses horizontal axis when dx > dy', () => {
    swipe(hostEl, 0, 0, 80, 20);
    expect(store.setNextDirection).toHaveBeenCalledWith('right');
  });

  it('uses vertical axis when dy > dx', () => {
    swipe(hostEl, 0, 0, 20, 80);
    expect(store.setNextDirection).toHaveBeenCalledWith('down');
  });

  // ─── Minimum distance threshold ──────────────────────────────

  it('ignores swipes shorter than 30px', () => {
    swipe(hostEl, 0, 0, 20, 0);
    expect(store.setNextDirection).not.toHaveBeenCalled();
  });

  it('triggers on swipe of exactly 30px', () => {
    swipe(hostEl, 0, 0, 30, 0);
    expect(store.setNextDirection).toHaveBeenCalledWith('right');
  });

  it('ignores tiny diagonal swipes below threshold', () => {
    swipe(hostEl, 0, 0, 10, 10);
    expect(store.setNextDirection).not.toHaveBeenCalled();
  });
});

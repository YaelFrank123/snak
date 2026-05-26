import { describe, it, expect, beforeEach, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';

import { ScorePanelComponent } from './score-panel.component';
import { SnakeGameStore } from '../../store';
import { createMockStore } from '../../testing/mock-store';

describe('ScorePanelComponent', () => {
  let store: ReturnType<typeof createMockStore>;

  beforeEach(() => {
    store = createMockStore();
    TestBed.configureTestingModule({
      imports: [ScorePanelComponent],
      providers: [{ provide: SnakeGameStore, useValue: store }],
    });
  });

  function render() {
    const fixture = TestBed.createComponent(ScorePanelComponent);
    fixture.detectChanges();
    return fixture;
  }

  // ─── Score & high score display ───────────────────────────────

  it('displays the current score', () => {
    store._score.set(7);
    const fixture = render();
    const text = fixture.nativeElement.textContent as string;
    expect(text).toContain('7');
  });

  it('displays the high score', () => {
    store._highScore.set(42);
    const fixture = render();
    const text = fixture.nativeElement.textContent as string;
    expect(text).toContain('42');
  });

  it('updates score in the DOM when the signal changes', () => {
    store._score.set(0);
    const fixture = render();
    store._score.set(5);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('5');
  });

  // ─── Speed bar visibility ─────────────────────────────────────

  it('hides the speed bar when status is idle', () => {
    store._status.set('idle');
    const fixture = render();
    const bar = fixture.nativeElement.querySelector('.score-panel__speed-bar-wrap');
    expect(bar).toBeNull();
  });

  it('shows the speed bar when status is running', () => {
    store._status.set('running');
    const fixture = render();
    const bar = fixture.nativeElement.querySelector('.score-panel__speed-bar-wrap');
    expect(bar).not.toBeNull();
  });

  it('shows the speed bar when status is paused', () => {
    store._status.set('paused');
    const fixture = render();
    const bar = fixture.nativeElement.querySelector('.score-panel__speed-bar-wrap');
    expect(bar).not.toBeNull();
  });

  it('hides the speed bar when status is gameOver', () => {
    store._status.set('gameOver');
    const fixture = render();
    const bar = fixture.nativeElement.querySelector('.score-panel__speed-bar-wrap');
    expect(bar).toBeNull();
  });

  // ─── Speed fill width ─────────────────────────────────────────

  it('sets the speed fill width to the speedPercent value', () => {
    store._status.set('running');
    store._speedPercent.set(60);
    const fixture = render();
    const fill = fixture.nativeElement.querySelector('.score-panel__speed-fill') as HTMLElement;
    expect(fill.style.width).toBe('60%');
  });

  it('shows 0% fill at the start of a game', () => {
    store._status.set('running');
    store._speedPercent.set(0);
    const fixture = render();
    const fill = fixture.nativeElement.querySelector('.score-panel__speed-fill') as HTMLElement;
    expect(fill.style.width).toBe('0%');
  });

  // ─── Score bump — second game ─────────────────────────────────

  it('shows score bump in the second game after score reset', () => {
    store._score.set(10); // game 1 reached score 10
    const fixture = render();
    fixture.detectChanges();

    store._score.set(0); // new game starts — score drops
    fixture.detectChanges();

    store._score.set(1); // first score of game 2
    fixture.detectChanges();

    const bumped = fixture.nativeElement.querySelector('.score-panel__value--bump');
    expect(bumped).not.toBeNull();
  });

  // ─── ngOnDestroy ──────────────────────────────────────────────

  it('does not throw when destroyed with a pending bump timer', () => {
    vi.useFakeTimers();
    store._score.set(0);
    const fixture = render();
    store._score.set(1); // triggers 350 ms timer
    fixture.detectChanges();
    expect(() => fixture.destroy()).not.toThrow();
    vi.useRealTimers();
  });
});

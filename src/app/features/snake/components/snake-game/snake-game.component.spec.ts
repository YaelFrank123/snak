import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';

import { SnakeGameComponent } from './snake-game.component';
import { SnakeGameStore } from '../../store';
import { GameLoopService } from '../../engine';
import { CollisionService } from '../../engine/collision.service';
import { FruitService } from '../../engine/fruit.service';
import { createMockStore } from '../../testing/mock-store';

function createMockGameLoop() {
  return { start: vi.fn(), stop: vi.fn(), ngOnDestroy: vi.fn() };
}

describe('SnakeGameComponent', () => {
  let store: ReturnType<typeof createMockStore>;
  let gameLoop: ReturnType<typeof createMockGameLoop>;

  beforeEach(() => {
    vi.useFakeTimers();
    store = createMockStore();
    vi.spyOn(store, 'startGame');
    vi.spyOn(store, 'pauseGame');
    vi.spyOn(store, 'resumeGame');
    gameLoop = createMockGameLoop();

    // SnakeGameComponent declares its own `providers` array, so we must use
    // overrideComponent to inject mocks — TestBed providers alone won't reach it.
    TestBed.configureTestingModule({
      imports: [SnakeGameComponent],
    }).overrideComponent(SnakeGameComponent, {
      set: {
        providers: [
          { provide: SnakeGameStore,   useValue: store },
          { provide: GameLoopService,  useValue: gameLoop },
          { provide: CollisionService, useValue: {} },
          { provide: FruitService,     useValue: {} },
        ],
      },
    });
  });

  afterEach(() => vi.useRealTimers());

  function render() {
    const fixture = TestBed.createComponent(SnakeGameComponent);
    fixture.detectChanges();
    return fixture;
  }

  // ─── Difficulty buttons ───────────────────────────────────────

  it('renders 3 difficulty buttons when idle', () => {
    store._status.set('idle');
    const fixture = render();
    const btns = fixture.nativeElement.querySelectorAll('.snake-game__diff-btn');
    expect(btns.length).toBe(3);
  });

  it('renders difficulty buttons when gameOver', () => {
    store._status.set('gameOver');
    const fixture = render();
    const btns = fixture.nativeElement.querySelectorAll('.snake-game__diff-btn');
    expect(btns.length).toBe(3);
  });

  it('hides difficulty buttons when running', () => {
    store._status.set('running');
    const fixture = render();
    const btns = fixture.nativeElement.querySelectorAll('.snake-game__diff-btn');
    expect(btns.length).toBe(0);
  });

  // ─── Pause / Resume buttons ───────────────────────────────────

  it('shows pause button when running', () => {
    store._status.set('running');
    const fixture = render();
    expect(fixture.nativeElement.querySelector('.snake-game__pause-btn')).not.toBeNull();
  });

  it('shows resume button when paused', () => {
    store._status.set('paused');
    const fixture = render();
    expect(fixture.nativeElement.querySelector('.snake-game__pause-btn--resume')).not.toBeNull();
  });

  it('calls pauseGame() when pause button clicked', () => {
    store._status.set('running');
    const fixture = render();
    fixture.nativeElement.querySelector('.snake-game__pause-btn').click();
    expect(store.pauseGame).toHaveBeenCalledTimes(1);
  });

  it('calls resumeGame() when resume button clicked', () => {
    store._status.set('paused');
    const fixture = render();
    fixture.nativeElement.querySelector('.snake-game__pause-btn--resume').click();
    expect(store.resumeGame).toHaveBeenCalledTimes(1);
  });

  // ─── Countdown ────────────────────────────────────────────────

  it('shows countdown overlay when onStart() called', () => {
    store._status.set('idle');
    const fixture = render();
    fixture.componentInstance['onStart']();
    fixture.detectChanges();
    const overlay = fixture.nativeElement.querySelector('.snake-game__overlay--countdown');
    expect(overlay).not.toBeNull();
    expect(overlay.textContent.trim()).toBe('3');
  });

  it('counts down from 3 to 1', () => {
    store._status.set('idle');
    const fixture = render();
    fixture.componentInstance['onStart']();

    vi.advanceTimersByTime(1000);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.snake-game__overlay--countdown').textContent.trim()).toBe('2');

    vi.advanceTimersByTime(1000);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.snake-game__overlay--countdown').textContent.trim()).toBe('1');
  });

  it('calls startGame() after countdown finishes', () => {
    store._status.set('idle');
    const fixture = render();
    fixture.componentInstance['onStart']();
    vi.advanceTimersByTime(3000);
    expect(store.startGame).toHaveBeenCalledTimes(1);
  });

  it('clears countdown overlay after startGame is called', () => {
    store._status.set('idle');
    const fixture = render();
    fixture.componentInstance['onStart']();
    vi.advanceTimersByTime(3000);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.snake-game__overlay--countdown')).toBeNull();
  });

  // ─── Game Over overlay ────────────────────────────────────────

  it('shows game-over overlay when status is gameOver', () => {
    store._status.set('gameOver');
    const fixture = render();
    expect(fixture.nativeElement.querySelector('.snake-game__overlay--game-over')).not.toBeNull();
  });

  it('shows paused overlay when status is paused', () => {
    store._status.set('paused');
    const fixture = render();
    expect(fixture.nativeElement.querySelector('.snake-game__overlay')).not.toBeNull();
  });
});

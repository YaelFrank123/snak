import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';

import { GameLoopService } from './game-loop.service';
import { SnakeGameStore } from '../store/snake-game.store';

function createMockStore(intervalMs = 100) {
  const tickIntervalSig = signal(intervalMs);
  return {
    tickIntervalMs: tickIntervalSig.asReadonly(),
    tick: vi.fn(),
    _setInterval: (ms: number) => tickIntervalSig.set(ms),
  };
}

describe('GameLoopService', () => {
  let service: GameLoopService;
  let mockStore: ReturnType<typeof createMockStore>;

  beforeEach(() => {
    vi.useFakeTimers();
    mockStore = createMockStore(100);

    TestBed.configureTestingModule({
      providers: [
        GameLoopService,
        { provide: SnakeGameStore, useValue: mockStore },
      ],
    });

    service = TestBed.inject(GameLoopService);
  });

  afterEach(() => {
    service.ngOnDestroy();
    vi.useRealTimers();
  });

  it('does not call tick before start()', () => {
    vi.advanceTimersByTime(500);
    expect(mockStore.tick).not.toHaveBeenCalled();
  });

  it('calls tick after one interval elapses', () => {
    service.start();
    vi.advanceTimersByTime(100);
    expect(mockStore.tick).toHaveBeenCalledTimes(1);
  });

  it('calls tick multiple times as intervals pass', () => {
    service.start();
    vi.advanceTimersByTime(350);
    expect(mockStore.tick).toHaveBeenCalledTimes(3);
  });

  it('stops calling tick after stop()', () => {
    service.start();
    vi.advanceTimersByTime(200);
    service.stop();
    vi.advanceTimersByTime(300);
    expect(mockStore.tick).toHaveBeenCalledTimes(2);
  });

  it('does not throw on stop() when not running', () => {
    expect(() => service.stop()).not.toThrow();
  });

  it('calling start() twice only fires once per interval (no double timer)', () => {
    service.start();
    service.start();
    vi.advanceTimersByTime(100);
    expect(mockStore.tick).toHaveBeenCalledTimes(1);
  });

  it('cleans up the interval on ngOnDestroy', () => {
    service.start();
    service.ngOnDestroy();
    vi.advanceTimersByTime(500);
    expect(mockStore.tick).toHaveBeenCalledTimes(0);
  });

  it('restarts with new interval when tickIntervalMs changes after a tick', () => {
    // Simulate speed-up: after first tick, interval drops from 100 → 50
    mockStore.tick.mockImplementationOnce(() => {
      mockStore._setInterval(50);
    });

    service.start();
    vi.advanceTimersByTime(100); // first tick fires, self-restart with 50ms interval
    vi.advanceTimersByTime(50);  // second tick fires after 50ms
    expect(mockStore.tick).toHaveBeenCalledTimes(2);
  });
});

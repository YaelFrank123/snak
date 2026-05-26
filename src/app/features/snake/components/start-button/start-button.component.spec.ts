import { describe, it, expect, beforeEach, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';

import { StartButtonComponent } from './start-button.component';
import { SnakeGameStore } from '../../store';
import { createMockStore } from '../../testing/mock-store';

describe('StartButtonComponent', () => {
  let store: ReturnType<typeof createMockStore>;

  beforeEach(() => {
    store = createMockStore();
    TestBed.configureTestingModule({
      imports: [StartButtonComponent],
      providers: [{ provide: SnakeGameStore, useValue: store }],
    });
  });

  function render() {
    const fixture = TestBed.createComponent(StartButtonComponent);
    fixture.detectChanges();
    return fixture;
  }

  function getButton(fixture: ReturnType<typeof render>): HTMLButtonElement | null {
    return fixture.nativeElement.querySelector('.start-btn');
  }

  // ─── Visibility ───────────────────────────────────────────────

  it('shows the button when status is idle', () => {
    store._status.set('idle');
    expect(getButton(render())).not.toBeNull();
  });

  it('shows the button when status is gameOver', () => {
    store._status.set('gameOver');
    expect(getButton(render())).not.toBeNull();
  });

  it('hides the button when status is running', () => {
    store._status.set('running');
    expect(getButton(render())).toBeNull();
  });

  it('hides the button when status is paused', () => {
    store._status.set('paused');
    expect(getButton(render())).toBeNull();
  });

  // ─── Label ───────────────────────────────────────────────────

  it('shows "START" label when status is idle', () => {
    store._status.set('idle');
    const btn = getButton(render());
    expect(btn?.textContent?.trim()).toBe('START');
  });

  it('shows "RESTART" label when status is gameOver', () => {
    store._status.set('gameOver');
    const btn = getButton(render());
    expect(btn?.textContent?.trim()).toBe('RESTART');
  });

  // ─── Click event ─────────────────────────────────────────────

  it('emits clicked event when button is pressed', () => {
    store._status.set('idle');
    const fixture = render();
    const clickedSpy = vi.fn();
    fixture.componentInstance.clicked.subscribe(clickedSpy);

    getButton(fixture)?.click();
    expect(clickedSpy).toHaveBeenCalledTimes(1);
  });

  it('emits clicked once per click, not more', () => {
    store._status.set('idle');
    const fixture = render();
    const clickedSpy = vi.fn();
    fixture.componentInstance.clicked.subscribe(clickedSpy);

    getButton(fixture)?.click();
    getButton(fixture)?.click();
    expect(clickedSpy).toHaveBeenCalledTimes(2);
  });
});

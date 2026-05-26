import { describe, it, expect, beforeEach, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { Component } from '@angular/core';

import { KeyboardControlsDirective } from './keyboard-controls.directive';
import { SnakeGameStore } from '../store';
import { createMockStore } from '../testing/mock-store';

@Component({
  selector: 'test-host',
  standalone: true,
  imports: [KeyboardControlsDirective],
  template: '<div appKeyboardControls></div>',
})
class TestHostComponent {}

function dispatchKey(key: string): void {
  window.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
}

describe('KeyboardControlsDirective', () => {
  let store: ReturnType<typeof createMockStore>;

  beforeEach(() => {
    store = createMockStore();
    vi.spyOn(store, 'setNextDirection');
    vi.spyOn(store, 'pauseGame');
    vi.spyOn(store, 'resumeGame');

    TestBed.configureTestingModule({
      imports: [TestHostComponent],
      providers: [{ provide: SnakeGameStore, useValue: store }],
    });
    TestBed.createComponent(TestHostComponent).detectChanges();
  });

  // ─── Arrow keys → setNextDirection ───────────────────────────

  it('calls setNextDirection("up") on ArrowUp', () => {
    dispatchKey('ArrowUp');
    expect(store.setNextDirection).toHaveBeenCalledWith('up');
  });

  it('calls setNextDirection("down") on ArrowDown', () => {
    dispatchKey('ArrowDown');
    expect(store.setNextDirection).toHaveBeenCalledWith('down');
  });

  it('calls setNextDirection("left") on ArrowLeft', () => {
    dispatchKey('ArrowLeft');
    expect(store.setNextDirection).toHaveBeenCalledWith('left');
  });

  it('calls setNextDirection("right") on ArrowRight', () => {
    dispatchKey('ArrowRight');
    expect(store.setNextDirection).toHaveBeenCalledWith('right');
  });

  // ─── Space bar ────────────────────────────────────────────────

  it('calls pauseGame() on Space when status is running', () => {
    store._status.set('running');
    dispatchKey(' ');
    expect(store.pauseGame).toHaveBeenCalledTimes(1);
    expect(store.resumeGame).not.toHaveBeenCalled();
  });

  it('calls resumeGame() on Space when status is paused', () => {
    store._status.set('paused');
    dispatchKey(' ');
    expect(store.resumeGame).toHaveBeenCalledTimes(1);
    expect(store.pauseGame).not.toHaveBeenCalled();
  });

  it('does nothing on Space when status is idle', () => {
    store._status.set('idle');
    dispatchKey(' ');
    expect(store.pauseGame).not.toHaveBeenCalled();
    expect(store.resumeGame).not.toHaveBeenCalled();
  });

  // ─── Unrelated keys ──────────────────────────────────────────

  it('ignores unrelated keys like "a"', () => {
    dispatchKey('a');
    expect(store.setNextDirection).not.toHaveBeenCalled();
    expect(store.pauseGame).not.toHaveBeenCalled();
  });

  it('ignores Enter key', () => {
    dispatchKey('Enter');
    expect(store.setNextDirection).not.toHaveBeenCalled();
  });

  it('does not call setNextDirection on Space', () => {
    store._status.set('running');
    dispatchKey(' ');
    expect(store.setNextDirection).not.toHaveBeenCalled();
  });
});

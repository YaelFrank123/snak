import { describe, it, expect, beforeEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';

import { GameBoardComponent } from './game-board.component';
import { SnakeGameStore } from '../../store';
import { createMockStore } from '../../testing/mock-store';

describe('GameBoardComponent', () => {
  let store: ReturnType<typeof createMockStore>;

  beforeEach(() => {
    store = createMockStore();
    TestBed.configureTestingModule({
      imports: [GameBoardComponent],
      providers: [{ provide: SnakeGameStore, useValue: store }],
    });
  });

  function render() {
    const fixture = TestBed.createComponent(GameBoardComponent);
    fixture.detectChanges();
    return fixture;
  }

  // ─── Grid dimensions ────────────────────────────────────────────

  it('renders boardSize rows', () => {
    store._boardSize.set(4);
    const fixture = render();
    const rows = fixture.nativeElement.querySelectorAll('.board__row');
    expect(rows.length).toBe(4);
  });

  it('renders boardSize cells in each row', () => {
    store._boardSize.set(4);
    const fixture = render();
    const firstRowCells = fixture.nativeElement
      .querySelector('.board__row')
      .querySelectorAll('.board__cell');
    expect(firstRowCells.length).toBe(4);
  });

  // ─── Cell classes ─────────────────────────────────────────────

  it('marks the snake head cell with --head class', () => {
    store._boardSize.set(5);
    store._snake.set([{ row: 1, col: 1 }]);
    store._fruit.set(null);
    const fixture = render();
    const headCell = fixture.nativeElement.querySelector('.board__cell--head');
    expect(headCell).not.toBeNull();
  });

  it('marks snake body segments with --snake class', () => {
    store._boardSize.set(5);
    store._snake.set([
      { row: 1, col: 2 },
      { row: 1, col: 1 },
      { row: 1, col: 0 },
    ]);
    store._fruit.set(null);
    const fixture = render();
    const bodyCells = fixture.nativeElement.querySelectorAll('.board__cell--snake');
    expect(bodyCells.length).toBe(2);
  });

  it('marks the fruit cell with --fruit class', () => {
    store._boardSize.set(5);
    store._snake.set([]);
    store._fruit.set({ row: 3, col: 3 });
    const fixture = render();
    const fruitCell = fixture.nativeElement.querySelector('.board__cell--fruit');
    expect(fruitCell).not.toBeNull();
  });

  it('marks remaining cells as --empty', () => {
    store._boardSize.set(3);
    store._snake.set([{ row: 0, col: 0 }]);
    store._fruit.set({ row: 2, col: 2 });
    const fixture = render();
    const emptyCells = fixture.nativeElement.querySelectorAll('.board__cell--empty');
    // 3×3=9, minus 1 head, minus 1 fruit = 7 empty cells
    expect(emptyCells.length).toBe(7);
  });

  // ─── Wall mode class ──────────────────────────────────────────

  it('does not apply board--teleport when wallMode is solid', () => {
    store._wallMode.set('solid');
    const fixture = render();
    expect(fixture.nativeElement.querySelector('.board--teleport')).toBeNull();
  });

  it('applies board--teleport class when wallMode is teleport', () => {
    store._wallMode.set('teleport');
    const fixture = render();
    expect(fixture.nativeElement.querySelector('.board--teleport')).not.toBeNull();
  });

  // ─── Reactivity ──────────────────────────────────────────────

  it('updates the grid when store signals change', () => {
    store._boardSize.set(3);
    store._snake.set([]);
    store._fruit.set(null);
    const fixture = render();

    expect(fixture.nativeElement.querySelectorAll('.board__cell--head').length).toBe(0);

    store._snake.set([{ row: 1, col: 1 }]);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelectorAll('.board__cell--head').length).toBe(1);
  });
});

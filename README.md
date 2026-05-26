# Angular Snake

A fully-featured Snake game built with **Angular 21**, showcasing modern Angular patterns: Signals, OnPush change detection, scoped dependency injection, and lazy-loaded feature routing.

---

## Getting started

```bash
npm install
npm start        # http://localhost:4200
npm run build    # production build → dist/
npm test         # run unit tests (Vitest, no browser needed)
```

---

## Architecture overview

```
src/app/
├── app.ts                        # Root component — RouterOutlet only
├── app.routes.ts                 # Lazy-loads the snake feature
└── features/snake/
    ├── snake.routes.ts           # Feature routes
    ├── constants.ts              # All magic numbers in one place
    ├── models/                   # TypeScript interfaces & initial state
    ├── store/                    # SnakeGameStore — single source of truth
    ├── engine/                   # Pure, stateless services
    │   ├── collision.service.ts
    │   ├── fruit.service.ts
    │   └── game-loop.service.ts
    ├── utils/                    # Pure functions (grid, movement, wrapping)
    ├── directives/               # Keyboard & swipe input
    └── components/               # UI layer (OnPush, no business logic)
```

### Key design decisions

| Decision | Why |
|---|---|
| **Angular Signals** everywhere | Fine-grained reactivity without RxJS overhead |
| **`ChangeDetectionStrategy.OnPush`** on every component | Renders only when a signal actually changes |
| **Scoped providers** (`SnakeGameStore`, `GameLoopService`) | Tied to the component lifecycle; avoids stale state across game sessions |
| **Pure utility functions** in `utils/` | Easily testable without Angular DI |
| **Barrel files** (`index.ts` per folder) | Cleaner imports, enforces module boundaries |
| **Lazy-loaded feature route** | The snake bundle is only downloaded when the route is visited |
| **`constants.ts`** | All tuneable values in one place — no magic numbers in business logic |

---

## Layer responsibilities

### `SnakeGameStore`
The single source of truth. Holds all game state as a `signal<GameState>` and exposes:
- Readonly `computed` selectors (`snake`, `fruit`, `score`, `status`, …)
- Actions: `startGame()`, `tick()`, `setNextDirection()`, `pauseGame()`, `resumeGame()`, `setDifficulty()`
- Persists the high score to `localStorage` with graceful error handling

### Engine services (stateless)
- `CollisionService` — wall and self-collision checks
- `FruitService` — random fruit placement that avoids occupied cells
- `GameLoopService` — manages `setInterval`; self-restarts when the tick interval changes (speed-up after eating)

### Utils
Pure functions with no side-effects: `movePosition`, `wrapPosition`, `positionsEqual`, `isReverseDirection`, `buildGrid`.

---

## Game features

- **Three difficulty levels** — Easy (teleport walls, no expiry), Medium, Hard
- **Fruit expiry** — regular fruit disappears after N ticks with a visual warning
- **Bonus fruit** — 35% chance to spawn after eating; worth 3 points, short lifespan
- **Dynamic speed** — snake speeds up by 5 ms per fruit eaten, down to 50 ms
- **High score** — persisted in `localStorage`
- **Pause/Resume** — Space bar or on-screen button
- **Keyboard + swipe** — playable on desktop and mobile

---

## Testing

```bash
npm test                      # run all tests once
npm test -- --watch           # watch mode
```

- **196 unit tests** across 11 spec files
- Framework: **Vitest** via `@angular/build:unit-test`
- No browser required — runs in jsdom
- Covers: store actions, tick logic, collision detection, fruit generation, game loop timing, bonus-fruit scoring, warning computeds, high-score edge cases, component rendering

### Coverage

```bash
npm test -- --coverage
```

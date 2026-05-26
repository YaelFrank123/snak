import { Routes } from '@angular/router';

export const SNAKE_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./components/snake-game/snake-game.component').then(
        (m) => m.SnakeGameComponent,
      ),
  },
];

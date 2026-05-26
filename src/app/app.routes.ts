import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadChildren: () =>
      import('./features/snake/snake.routes').then((m) => m.SNAKE_ROUTES),
  },
];

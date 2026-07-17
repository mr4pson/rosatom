import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./masters/masters-page.component').then(
        (m) => m.MastersPageComponent,
      ),
  },
  { path: '**', redirectTo: '' },
];

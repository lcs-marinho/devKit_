import { Routes } from '@angular/router';
import { BuilderPage } from './features/builder/builder';

export const routes: Routes = [
  { path: '', component: BuilderPage },
  { path: '**', redirectTo: '' },
];

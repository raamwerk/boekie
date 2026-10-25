import { Routes } from '@angular/router';
import { Shelf } from './shelf/shelf';
import { bookResolver } from './book/book-resolver';

export const routes: Routes = [
  { path: '', component: Shelf, title: 'Boekie' },
  {
    path: 'book/:slug',
    loadComponent: () => import('./book/book-view').then((m) => m.BookView),
    resolve: { opened: bookResolver },
  },
  { path: '**', redirectTo: '' },
];

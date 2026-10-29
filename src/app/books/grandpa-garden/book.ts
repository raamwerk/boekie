import { Book } from '../../core/book';
import { GrandpaGardenCover } from './cover';

export const grandpaGarden: Book = {
  slug: 'grandpa-garden',
  title: 'In de tuin van opa',
  language: 'nl',
  colors: {
    backdrop: 'radial-gradient(ellipse at 50% 30%, #eef6ee, #8ecb5c 85%)',
    endpaper: '#ffd45c',
    backCover: '#5daa48',
  },
  cover: GrandpaGardenCover,
  loadPages: () => import('./pages').then((m) => m.pages),
};

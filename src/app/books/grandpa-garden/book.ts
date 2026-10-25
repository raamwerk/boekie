import { Book } from '../../core/book';
import { GrandpaGardenCover } from './cover';

export const grandpaGarden: Book = {
  slug: 'grandpa-garden',
  title: 'In de tuin van opa',
  language: 'nl',
  colors: {
    backdrop: 'radial-gradient(ellipse at 50% 30%, #dff3d4, #9fd08a 80%)',
    endpaper: '#ffd166',
    backCover: '#5d9c59',
  },
  cover: GrandpaGardenCover,
  loadPages: () => import('./pages').then((m) => m.pages),
};

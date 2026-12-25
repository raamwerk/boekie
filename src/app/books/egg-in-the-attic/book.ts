import { Book } from '../../core/book';
import { EggInTheAtticCover } from './cover';

export const eggInTheAttic: Book = {
  slug: 'egg-in-the-attic',
  title: 'Het ei op zolder',
  language: 'nl',
  colors: {
    backdrop: 'radial-gradient(ellipse at 50% 35%, #a9cfc4, #4f9a94 85%)',
    endpaper: '#e3b04b',
    backCover: '#d9402f',
  },
  firstPage: 'left',
  preferredOrientation: 'landscape',
  cover: EggInTheAtticCover,
  loadPages: () => import('./pages').then((m) => m.pages),
};

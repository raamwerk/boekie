import { Book } from '../../core/book';
import { ItWasAWonderCover } from './cover';

export const itWasAWonder: Book = {
  slug: 'it-was-a-wonder',
  title: 'Het was een wonder!',
  language: 'nl',
  colors: {
    backdrop: 'radial-gradient(ellipse at 50% 30%, #3d2470, #2a1650 75%)',
    endpaper: '#ff4f9a',
    backCover: '#25d3c4',
  },
  firstPage: 'left',
  preferredOrientation: 'landscape',
  cover: ItWasAWonderCover,
  loadPages: () => import('./pages').then((m) => m.pages),
};

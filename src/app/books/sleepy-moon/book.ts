import { Book } from '../../core/book';
import { SleepyMoonCover } from './cover';

export const sleepyMoon: Book = {
  slug: 'sleepy-moon',
  title: 'De maan kan niet slapen',
  language: 'nl',
  colors: {
    backdrop: 'radial-gradient(ellipse at 50% 30%, #1b2869, #0c1438 75%)',
    endpaper: '#222f69',
    backCover: '#131b46',
  },
  cover: SleepyMoonCover,
  loadPages: () => import('./pages').then((m) => m.pages),
};

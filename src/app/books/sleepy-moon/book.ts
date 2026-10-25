import { Book } from '../../core/book';
import { SleepyMoonCover } from './cover';

export const sleepyMoon: Book = {
  slug: 'sleepy-moon',
  title: 'De maan kan niet slapen',
  language: 'nl',
  colors: {
    backdrop: 'radial-gradient(ellipse at 50% 30%, #1c2a63, #070d26 75%)',
    endpaper: '#22306e',
    backCover: '#0d1a45',
  },
  cover: SleepyMoonCover,
  loadPages: () => import('./pages').then((m) => m.pages),
};

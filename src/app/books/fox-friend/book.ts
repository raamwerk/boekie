import { Book } from '../../core/book';
import { FoxFriendCover } from './cover';

export const foxFriend: Book = {
  slug: 'fox-friend',
  title: 'Vos zoekt een vriendje',
  language: 'nl',
  colors: {
    backdrop: '#f5ead0',
    endpaper: '#87a07a',
    backCover: '#e2702c',
  },
  cover: FoxFriendCover,
  loadPages: () => import('./pages').then((m) => m.pages),
};

import { Book } from '../../core/book';
import { FoxFriendCover } from './cover';

export const foxFriend: Book = {
  slug: 'fox-friend',
  title: 'Vos zoekt een vriendje',
  language: 'nl',
  colors: {
    backdrop: 'radial-gradient(ellipse at 50% 30%, #ffd59e, #f5a35c 80%)',
    endpaper: '#f26b21',
    backCover: '#2a9d5c',
  },
  cover: FoxFriendCover,
  loadPages: () => import('./pages').then((m) => m.pages),
};

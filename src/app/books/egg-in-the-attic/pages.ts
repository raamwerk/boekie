import { BookPages } from '../../core/book';
import { Page01 } from './pages/page-01';
import { Page02 } from './pages/page-02';
import { Page03 } from './pages/page-03';
import { Page04 } from './pages/page-04';
import { Text01 } from './pages/text-01';
import { Text02 } from './pages/text-02';
import { Text03 } from './pages/text-03';
import { Text04 } from './pages/text-04';

/** Per page of the manuscript: the text on the left page, the illustration on the right. */
export const pages: BookPages = [Text01, Page01, Text02, Page02, Text03, Page03, Text04, Page04];

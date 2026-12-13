import type { Translation } from '../../types';
import type { KO_SHARED } from '../ko/shared';

export const EN_SHARED: Translation<typeof KO_SHARED> = {
  weekdays: {
    mon: 'M',
    tue: 'T',
    wed: 'W',
    thu: 'T',
    fri: 'F',
    sat: 'S',
    sun: 'S',
  },
  weekdayNames: {
    mon: 'Monday',
    tue: 'Tuesday',
    wed: 'Wednesday',
    thu: 'Thursday',
    fri: 'Friday',
    sat: 'Saturday',
    sun: 'Sunday',
  },
  justNow: 'just now',
  saveImageFailed: 'Couldn’t save the image.',
  readTime: '{{minutes}} min read',
};

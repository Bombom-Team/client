import type { Translation } from '../../types';
import type { KO_TODAY } from '../ko/today';

export const EN_TODAY: Translation<typeof KO_TODAY> = {
  title: "Today's newsletters",
  empty: 'No new newsletters',
  unreadList: 'New newsletters ({{count}})',
  readList: 'Read newsletters ({{count}})',
  emptyCard: {
    lead: 'Subscribe to newsletters and manage them easily on BomBom.',
    support: 'Your subscribed newsletters will show up here, neatly organized.',
    recommendLink: 'See recommended newsletters',
  },
  card: {
    from: 'from {{name}}',
    readTime: '{{minutes}} min',
    thumbnailAlt: 'Article thumbnail',
    read: 'Read',
  },
  bookmark: {
    error: "We couldn't update your bookmark. Please try again.",
    add: 'Add bookmark',
    remove: 'Remove bookmark',
  },
  streak: {
    dayCount: '{{count}} days',
    summary:
      'On a {{days}}-day reading streak. {{shields}} shields left. {{dayStatuses}}',
    dayStatus: '{{weekday}}: {{status}}',
    activityLink: '{{summary}}. See my reading activity',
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
    status: {
      READ: 'read',
      PENDING: 'not read yet',
      BEFORE_JOIN: 'before joining',
      SHIELD: 'shield used',
      REST: 'day off',
      NO_ARTICLE: 'no newsletter arrived',
      MISSED: 'missed',
      FUTURE: 'upcoming',
      UNKNOWN: 'no record',
    },
  },
};

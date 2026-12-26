import type { Translation } from '../../types';
import type { KO_TODAY } from '../ko/today';

export const EN_TODAY: Translation<typeof KO_TODAY> = {
  empty: 'No newsletters today',
  emptyLead: 'New issues will show up here when they arrive.',
  unreadList: 'New newsletters ({{count}})',
  readList: 'Read newsletters ({{count}})',
  emptyCard: {
    recommendLink: 'See recommended newsletters',
    storageLink: 'Go to my newsletters',
  },
  card: {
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
    dayCount_one: '{{count}} day',
    dayCount_other: '{{count}} days',
    summary:
      'On a {{days}}-day reading streak. Shields left: {{shields}}. {{dayStatuses}}',
    dayStatus: '{{weekday}}: {{status}}',
    activityLink: '{{summary}}. See my reading activity',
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

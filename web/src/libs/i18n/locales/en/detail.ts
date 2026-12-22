import type { Translation } from '../../types';
import type { KO_DETAIL } from '../ko/detail';

export const EN_DETAIL: Translation<typeof KO_DETAIL> = {
  readTime: '{{minutes}} min',
  shareMessage:
    'If you found this newsletter useful, share it with your colleagues. Feel free to reach out anytime with feedback or suggestions.',
  actions: {
    readComplete: 'Mark article as read',
    fontSize: 'Adjust text size',
    bookmark: 'Bookmark',
    scrollTop: 'Back to top',
  },
  fontSize: {
    title: 'Text size',
    close: 'Close text size settings',
    sampleLetter: 'A',
    optionLabel: '{{label}} {{percentage}} percent',
    options: {
      small: 'Small',
      normal: 'Default',
      large: 'Large',
      extraLarge: 'Extra large',
      largest: 'Largest',
    },
  },
  todayUnread: {
    title: "Other articles you haven't read today",
    emptyTitle: "Congratulations! You've read all of today's newsletters!",
    emptyLead: 'You spent a day full of new knowledge.',
    emptySupport: 'See you tomorrow on BomBom!',
  },
  memo: {
    deleted: '(Deleted)',
    empty: 'No note.',
    placeholder: 'Write a note',
    panelTitle: 'Reading notes',
    panelCount_one: '{{count}} note',
    panelCount_other: '{{count}} notes',
    expand: 'Expand reading notes',
    collapse: 'Collapse reading notes',
    close: 'Close reading notes',
    panelEmptyTitle: 'No notes yet',
    panelEmptyDescription: 'Write down the important parts as notes',
  },
  highlight: {
    unavailable:
      "You can't highlight this area. Please select the article text again.",
    saveFailed:
      "We couldn't save your highlight. Please try again in a moment.",
    removeFailed:
      "We couldn't remove your highlight. Please try again in a moment.",
  },
  readTooFast: "Reading too quickly isn't counted toward your reading activity",
};

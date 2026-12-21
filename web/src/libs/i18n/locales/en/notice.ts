import type { Translation } from '../../types';
import type { KO_NOTICE } from '../ko/notice';

export const EN_NOTICE: Translation<typeof KO_NOTICE> = {
  title: 'Notices',
  backToList: 'Back to list',
  loadFailed: 'Couldn’t load notices',
  retry: 'Try again',
  emptyCategory: 'No notices in this category yet',
  emptyTitle: 'No notices yet',
  emptyLead: 'New notices will appear on this page.',
  categoryGroup: 'Notice categories',
  all: 'All {{count}}',
  categories: {
    공지: 'Notice',
    업데이트: 'Update',
    이벤트: 'Event',
    점검: 'Maintenance',
  },
  pinned: 'Pinned',
  newNotice: 'New notice',
  neighbors: 'Other notices',
  next: 'Next',
  prev: 'Previous',
};

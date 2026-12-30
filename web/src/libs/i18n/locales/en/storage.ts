import type { Translation } from '../../types';
import type { KO_STORAGE } from '../ko/storage';

export const EN_STORAGE: Translation<typeof KO_STORAGE> = {
  title: 'Newsletter library',
  tabs: {
    label: 'Library tabs',
    today: 'Today',
    all: 'All',
  },
  empty: 'No saved newsletters',
  emptyLead: 'Subscribe to newsletters you like and start your collection.',
  loading: 'Loading...',
  warning: {
    lowCapacity: 'Your library is almost full.',
    autoDelete: 'Older content is deleted automatically after 500 items.',
    exceeded: 'Your library is over its limit.',
    exceededAutoDelete:
      'The oldest articles are deleted automatically every day at 3 AM.',
  },
  announce: {
    dontShowAgain: "Don't show again",
    close: 'Close notice',
  },
  search: {
    placeholder: 'Search by newsletter title...',
    emptyTitle: 'No results found',
    emptyLead: 'Try a different search term or change your filters.',
    tooShort: 'Enter at least two characters',
    tooShortLead: 'Longer search terms give more accurate results.',
  },
  controls: {
    unreadOnly: 'Hide read',
    sortNewest: 'Newest',
    sortOldest: 'Oldest',
    sortLabel: 'Sort: {{value}}',
    selectDelete: 'Delete articles',
    selectedCount: '{{count}} selected',
  },
  selection: {
    title: 'Select articles to delete',
    close: 'Close selection',
    selectAll: 'Select all',
    searchFilter: 'Search "{{keyword}}"',
    selectAllError: "Couldn't select all articles. Please try again.",
    delete: 'Delete',
    deleteCount: 'Delete ({{count}})',
    deleted: 'Deleted articles: {{count}}',
    deleteError: "Couldn't delete the articles. Please try again.",
  },
  deleteModal: {
    title: 'Delete the selected articles?',
    bookmarkWarning: 'Some of the selected articles are bookmarked.',
    descriptionWithBookmark:
      "Deleted articles can't be recovered, and their bookmarks will be removed too. \n Do you really want to delete them?",
    description:
      "Deleted articles can't be recovered. \n Do you want to delete them?",
    delete: 'Delete',
    cancel: 'Cancel',
  },
  filter: {
    title: 'Newsletters',
    all: 'All',
    allNewsletters: 'All newsletters',
    searchPlaceholder: 'Search newsletters by name',
  },
  quickMenu: {
    title: 'Shortcuts',
    bookmark: 'Bookmarks',
    memo: 'Notes',
    guide: 'Guide',
  },
  usage: {
    title: 'Library usage',
    openLabel: 'Library usage: {{current}} of {{max}}, view details',
    caption: 'Library usage {{current}} / {{max}}',
    loadFailed: "Couldn't load usage",
    retryLabel: 'Reload library usage',
    helpLabel: 'About library usage',
    guideTitle: 'What is library usage?',
    autoDelete:
      'When you have more than {{max}} articles, the oldest ones are deleted automatically every day at 3 AM.',
    keepReceiving:
      "You'll still receive every new newsletter even after {{max}} articles.",
    bookmarkExcluded:
      "Bookmarked articles don't count toward the {{max}} and are never deleted.",
    deletedGone: "Deleted articles can't be viewed again.",
  },
};

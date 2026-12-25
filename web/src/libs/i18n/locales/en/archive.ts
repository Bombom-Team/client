import type { Translation } from '../../types';
import type { KO_ARCHIVE } from '../ko/archive';

export const EN_ARCHIVE: Translation<typeof KO_ARCHIVE> = {
  bookmark: {
    title: 'Bookmarks',
    total: 'Total: {{count}}',
    empty: 'No bookmarked newsletters yet',
  },
  memo: {
    loadingMore: 'Loading remaining notes…',
    partialFailure: 'Could not load the remaining notes.',
    noLoadedResults: 'No matches in the notes loaded so far.',
    reload: 'Reload notes',
    previousArticle: 'Previous article',
    nextArticle: 'Next article',
    refreshFailed: 'Could not refresh notes. Showing previously loaded notes.',
    retry: 'Try again',
    searchLabel: 'Search article titles, notes, and highlights',
    searchPlaceholder: 'Search titles, notes, and highlights',
    list: 'Note list',
    untitled: 'Untitled',
    newsletter: 'Newsletter',
    noResults: 'No results found.',
    deletedArticle: 'Deleted article',
    navigation: 'Article navigation',
    noteCount: '{{count}} notes',
    summary: 'Articles: {{articles}} · Notes: {{notes}}',
    title: 'My highlights & memos',
    total: 'Total: {{count}}',
    empty: 'No newsletters with notes yet',
  },
  guide: {
    title: 'BomBom guide',
  },
};

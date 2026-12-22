import type { Translation } from '../../types';
import type { KO_ARCHIVE } from '../ko/archive';

export const EN_ARCHIVE: Translation<typeof KO_ARCHIVE> = {
  bookmark: {
    title: 'Bookmarks',
    total: 'Total: {{count}}',
    empty: 'No bookmarked newsletters yet',
  },
  memo: {
    summary: 'Articles: {{articles}} · Notes: {{notes}}',
    title: 'Notes',
    total: 'Total: {{count}}',
    empty: 'No newsletters with notes yet',
  },
  guide: {
    title: 'Guide mail',
  },
};

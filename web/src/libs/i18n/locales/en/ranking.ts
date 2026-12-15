import type { Translation } from '../../types';
import type { KO_RANKING } from '../ko/ranking';

export const EN_RANKING: Translation<typeof KO_RANKING> = {
  title: 'Ranking',
  comingSoon: {
    openDate: 'Late December',
    preview: {
      readingKing: 'Top Readers',
      newsletter: 'Newsletters',
      league: 'League',
    },
  },
};

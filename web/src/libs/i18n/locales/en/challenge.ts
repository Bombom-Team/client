import type { Translation } from '../../types';
import type { KO_CHALLENGE } from '../ko/challenge';

export const EN_CHALLENGE: Translation<typeof KO_CHALLENGE> = {
  comingSoon: {
    title: 'Challenge',
    heading: 'Challenges are on their way',
    description:
      'Reading challenges are only available in Korean for now. We’re getting them ready for English readers.',
    features: {
      daily: {
        title: 'Read every day',
        description: 'Keep a streak with a short daily reading goal.',
      },
      together: {
        title: 'Read together',
        description: 'Leave a note and see what others took away.',
      },
      medal: {
        title: 'Earn a medal',
        description: 'Finish a season to collect your medal.',
      },
    },
    explore: 'Explore newsletters',
  },
};

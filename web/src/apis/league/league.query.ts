import { queryOptions } from '@tanstack/react-query';
import {
  getLeagueGroup,
  getLeagues,
  getMyLeague,
  type GetLeagueGroupParams,
} from './league.api';

export const leagueQueries = {
  leagues: () =>
    queryOptions({
      queryKey: ['leagues'],
      queryFn: getLeagues,
    }),

  leagueGroup: ({ tier, groupNo }: GetLeagueGroupParams) =>
    queryOptions({
      queryKey: ['leagues', 'group', { tier, groupNo }],
      queryFn: () => getLeagueGroup({ tier, groupNo }),
    }),

  myLeague: () =>
    queryOptions({
      queryKey: ['leagues', 'me'],
      queryFn: getMyLeague,
    }),
};

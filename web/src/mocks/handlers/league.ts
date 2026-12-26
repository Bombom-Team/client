import { http, HttpResponse } from 'msw';
import { ENV } from '../../apis/env';
import {
  getMockLeagueMembers,
  LEAGUE_GROUP_COUNTS,
  MOCK_LEAGUE_LAST_RESULTS,
  MOCK_LEAGUE_RECORD,
} from '../datas/league';
import { LEAGUE_TIERS } from '@/constants/league';
import { createStorage } from '@/utils/localStorage';
import type {
  GetLeagueGroupResponse,
  GetLeaguesResponse,
  GetMyLeagueResponse,
  LeagueLastResult,
} from '@/apis/league/league.api';

const baseURL = ENV.baseUrl;
const ZONE_SIZE = 5;

// 지난주 결과를 확인하려면 개발자 도구에서 localStorage의 이 key를 "PROMOTED", "STAYED", "DEMOTED" 중 하나로 바꾸고 새로고침한다.
// 결과를 확인하면 key가 지워져 다시 뜨지 않는다.
const lastResultStorage = createStorage<LeagueLastResult['result'] | null>(
  'msw-league-last-result',
  null,
);

export const leagueHandlers = [
  http.get(`${baseURL}/leagues`, () => {
    const response: GetLeaguesResponse = {
      opened: true,
      startDate: '2026-12-28',
      endDate: '2027-01-03',
      daysLeft: 4,
      tiers: LEAGUE_TIERS.map((tier) => ({
        tier,
        groupCount: LEAGUE_GROUP_COUNTS[tier],
      })),
    };

    return HttpResponse.json(response);
  }),

  http.get(`${baseURL}/leagues/me`, () => {
    const lastResult = lastResultStorage.get();
    const response: GetMyLeagueResponse = {
      record: MOCK_LEAGUE_RECORD,
      lastResult: lastResult ? MOCK_LEAGUE_LAST_RESULTS[lastResult] : null,
    };

    return HttpResponse.json(response);
  }),

  http.post(`${baseURL}/leagues/me/last-result/check`, () => {
    lastResultStorage.remove();
    return new HttpResponse(null, { status: 204 });
  }),

  http.get(`${baseURL}/leagues/:tier/groups/:groupNo`, ({ params }) => {
    const tier = LEAGUE_TIERS.find((value) => value === params.tier);
    if (!tier) return new HttpResponse(null, { status: 400 });

    const response: GetLeagueGroupResponse = {
      tier,
      groupNo: Number(params.groupNo),
      promotionCount: tier === 'DIAMOND' ? 0 : ZONE_SIZE,
      demotionCount: tier === 'SPROUT' ? 0 : ZONE_SIZE,
      members: getMockLeagueMembers(tier),
    };

    return HttpResponse.json(response);
  }),
];

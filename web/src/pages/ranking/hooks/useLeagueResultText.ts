import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useLeagueName } from '@/hooks/useLeagueName';
import type { LeagueLastResult } from '@/apis/league/league.api';

// '골드 2조'. 조가 하나뿐인 단계는 '다이아몬드'처럼 단계 이름만 쓴다.
export const useLeagueResultText = ({
  tier,
  groupNo,
  groupCount,
}: LeagueLastResult) => {
  const { t } = useTranslation();
  const { getTierName } = useLeagueName();

  return useMemo(() => {
    const tierName = getTierName(tier);

    return groupCount > 1
      ? `${tierName} ${t('ranking.league.group', { groupNo })}`
      : tierName;
  }, [t, getTierName, tier, groupNo, groupCount]);
};

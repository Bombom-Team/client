import { useCallback, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import type { LeagueTier } from '@/apis/league/league.api';

// 단계 이름('골드')과 리그 이름('골드 리그')을 화면 언어로 바꾼다.
export const useLeagueName = () => {
  const { t } = useTranslation();

  const getTierName = useCallback(
    (tier: LeagueTier) => t(`ranking.league.tier.${tier}`),
    [t],
  );

  const getLeagueName = useCallback(
    (tier: LeagueTier) => t('ranking.league.name', { tier: getTierName(tier) }),
    [t, getTierName],
  );

  return useMemo(
    () => ({ getTierName, getLeagueName }),
    [getTierName, getLeagueName],
  );
};

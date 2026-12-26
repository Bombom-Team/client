import { ChevronIcon } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import LeagueMyRank from './LeagueMyRank';
import LeagueRankList from './LeagueRankList';
import LeagueTierPicker from './LeagueTierPicker';
import { Divider, EmptyText, MoreLink } from './ReadingKingLeaderboard.styles';
import ReadingKingLeaderboardSkeleton from './ReadingKingLeaderboardSkeleton';
import { queries } from '@/apis/queries';
import LeagueGem from '@/components/LeagueGem/LeagueGem';
import { TOP_LEAGUE_TIER } from '@/constants/league';
import { useAuth } from '@/contexts/AuthContext';
import { useLeagueName } from '@/hooks/useLeagueName';
import { trackLeagueTierClick } from '@/libs/googleAnalytics/rankingAnalytics';
import { useLocale } from '@/libs/i18n/useLocale';
import { formatMonthDayLabel } from '@/utils/date';
import type { LeagueTier } from '@/apis/league/league.api';

const FIRST_GROUP_NO = 1;

// 위젯은 순위와 XP만 보여 준다. 조 번호와 마감까지 남은 날은 랭킹 화면에서 본다.
const LeagueRankingContent = () => {
  const { t } = useTranslation();
  const locale = useLocale();
  const { getLeagueName } = useLeagueName();
  const { isLoggedIn, userProfile } = useAuth();
  // 메인 화면에서 처음 보이는 탭이라, 조회에 실패해도 화면 전체가 오류로 바뀌지 않게 suspense를 쓰지 않는다.
  const { data: leagues, isPending } = useQuery(queries.leagues());
  const { data: myLeague } = useQuery({
    ...queries.myLeague(),
    enabled: isLoggedIn,
  });
  // 처음 오는 사람도 목표가 보이도록 다이아몬드 리그부터 보여 준다.
  const [selectedTier, setSelectedTier] = useState<LeagueTier>(TOP_LEAGUE_TIER);

  if (isPending) return <ReadingKingLeaderboardSkeleton />;
  if (!leagues) return <EmptyText>{t('ranking.status.loadFailed')}</EmptyText>;
  if (!leagues.opened) {
    const [, month = 1, day = 1] = leagues.startDate.split('-').map(Number);

    return (
      <EmptyText>
        {t('ranking.league.beforeOpen.description', {
          date: formatMonthDayLabel(month, day, locale),
        })}
      </EmptyText>
    );
  }

  const record = myLeague?.record ?? null;
  const isMyTier = record?.tier === selectedTier;
  const groupCount =
    leagues.tiers.find(({ tier }) => tier === selectedTier)?.groupCount ?? 0;

  const handleTierSelect = (tier: LeagueTier) => {
    if (tier === selectedTier) return;

    trackLeagueTierClick(tier);
    setSelectedTier(tier);
  };

  return (
    <>
      <LeagueHeader>
        <LeagueGem tier={selectedTier} size={40} />
        <LeagueName aria-live="polite">
          {getLeagueName(selectedTier)}
        </LeagueName>
      </LeagueHeader>
      <LeagueTierPicker
        selectedTier={selectedTier}
        myTier={record?.tier ?? null}
        onTierSelect={handleTierSelect}
      />
      <LeagueRankList
        tier={selectedTier}
        groupNo={isMyTier ? record.groupNo : FIRST_GROUP_NO}
        hasMembers={groupCount > 0}
        myNickname={isMyTier ? (userProfile?.nickname ?? null) : null}
      />

      {userProfile && myLeague && (
        <>
          <Divider role="separator" aria-hidden="true" />
          <LeagueMyRank
            nickname={userProfile.nickname}
            record={record}
            onMyLeagueClick={() => record && handleTierSelect(record.tier)}
          />
        </>
      )}
      <MoreLink to="/ranking">
        {t('recommend.leaderboard.leagueLink')}
        <ChevronIcon direction="right" width={16} height={16} />
      </MoreLink>
    </>
  );
};

export default LeagueRankingContent;

const LeagueHeader = styled.div`
  display: flex;
  gap: 12px;
  align-items: center;
`;

const LeagueName = styled.h3`
  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t7Bold};
`;

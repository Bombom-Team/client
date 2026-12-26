import { useModal } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import LeagueBeforeOpen from './LeagueBeforeOpen';
import LeagueGuideModal from './LeagueGuideModal';
import LeagueJoinCard from './LeagueJoinCard';
import LeagueMemberList from './LeagueMemberList';
import LeaguePromotionModal from './LeaguePromotionModal';
import LeagueRecordCard from './LeagueRecordCard';
import LeagueResultModal from './LeagueResultModal';
import LeagueStage from './LeagueStage';
import LeagueTabSkeleton from './LeagueTabSkeleton';
import { useCheckLeagueResultMutation } from '../../hooks/useCheckLeagueResultMutation';
import RankingLoadError from '../RankingLoadError';
import { queries } from '@/apis/queries';
import { TOP_LEAGUE_TIER } from '@/constants/league';
import { useAuth } from '@/contexts/AuthContext';
import {
  trackLeagueTierClick,
  trackRankingItemClick,
} from '@/libs/googleAnalytics/rankingAnalytics';
import type { LeagueGroupKey } from '../../types/league';
import type { LeagueTier } from '@/apis/league/league.api';

const FIRST_GROUP_NO = 1;

const LeagueTab = () => {
  const { isLoading: isAuthLoading, isLoggedIn, userProfile } = useAuth();
  const {
    data: leagues,
    isPending: isLeaguesPending,
    refetch,
  } = useQuery(queries.leagues());
  const { data: myLeague, isPending: isMyLeaguePending } = useQuery({
    ...queries.myLeague(),
    enabled: isLoggedIn,
  });
  const { mutate: checkLeagueResult } = useCheckLeagueResultMutation();
  const [selectedGroup, setSelectedGroup] = useState<LeagueGroupKey | null>(
    null,
  );
  const {
    modalRef: guideModalRef,
    isOpen: isGuideOpen,
    openModal: openGuideModal,
    closeModal: closeGuideModal,
  } = useModal();

  // 내 리그를 모른 채 다이아몬드를 먼저 그렸다가 바뀌지 않도록 로그인 여부와 내 기록까지 기다린다.
  if (isLeaguesPending || isAuthLoading || (isLoggedIn && isMyLeaguePending))
    return <LeagueTabSkeleton />;
  if (!leagues) return <RankingLoadError onRetry={refetch} />;
  if (!leagues.opened)
    return <LeagueBeforeOpen startDate={leagues.startDate} />;

  const record = myLeague?.record ?? null;
  const lastResult = myLeague?.lastResult ?? null;
  const myTier = record?.tier ?? null;
  const myGroup: LeagueGroupKey | null = record
    ? { tier: record.tier, groupNo: record.groupNo }
    : null;
  // 내 리그가 없으면 메인 위젯처럼 다이아몬드부터 보여 준다.
  const shownGroup = selectedGroup ??
    myGroup ?? { tier: TOP_LEAGUE_TIER, groupNo: FIRST_GROUP_NO };
  const isMyGroup = record !== null && selectedGroup === null;
  const groupCount =
    leagues.tiers.find(({ tier }) => tier === shownGroup.tier)?.groupCount ?? 0;
  const hasOverlappingCard = isMyGroup || record === null;

  const handleTierSelect = (tier: LeagueTier) => {
    if (tier === shownGroup.tier) return;

    trackLeagueTierClick(tier);
    // 내 단계를 누르면 그 단계의 1조가 아니라 내 조로 돌아온다.
    setSelectedGroup(
      tier === myTier ? null : { tier, groupNo: FIRST_GROUP_NO },
    );
  };

  const handleGroupSelect = (groupNo: number) => {
    setSelectedGroup({ tier: shownGroup.tier, groupNo });
  };

  const handleGuideOpen = () => {
    trackRankingItemClick('league_guide');
    openGuideModal();
  };

  return (
    <Container>
      <LeagueStage
        shownGroup={shownGroup}
        groupCount={groupCount}
        myTier={myTier}
        isMyGroup={isMyGroup}
        daysLeft={leagues.daysLeft}
        hasOverlappingCard={hasOverlappingCard}
        onTierSelect={handleTierSelect}
        onGroupSelect={handleGroupSelect}
        onBackToMine={() => setSelectedGroup(null)}
        onGuideOpen={handleGuideOpen}
      />

      {hasOverlappingCard && (
        <OverlappingCard>
          {record ? (
            <LeagueRecordCard record={record} daysLeft={leagues.daysLeft} />
          ) : (
            <LeagueJoinCard isLoggedIn={isLoggedIn} />
          )}
        </OverlappingCard>
      )}

      <ListWrapper>
        <LeagueMemberList
          group={shownGroup}
          hasMembers={groupCount > 0}
          myNickname={isMyGroup ? (userProfile?.nickname ?? null) : null}
        />
      </ListWrapper>

      <LeagueGuideModal
        modalRef={guideModalRef}
        isOpen={isGuideOpen}
        closeModal={closeGuideModal}
        myTier={myTier}
      />
      {lastResult?.result === 'PROMOTED' && (
        <LeaguePromotionModal
          lastResult={lastResult}
          onClose={checkLeagueResult}
        />
      )}
      {lastResult && lastResult.result !== 'PROMOTED' && (
        <LeagueResultModal
          lastResult={lastResult}
          onClose={checkLeagueResult}
        />
      )}
    </Container>
  );
};

export default LeagueTab;

const Container = styled.div`
  display: flex;
  flex-direction: column;
`;

const OverlappingCard = styled.div`
  position: relative;
  margin-top: -28px;
`;

const ListWrapper = styled.div`
  margin-top: 12px;
`;

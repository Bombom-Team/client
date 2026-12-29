import { useModal } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import LeagueMemberItem from './LeagueMemberItem';
import LeagueMemberListSkeleton from './LeagueMemberListSkeleton';
import RankerBomiModal from '../RankerBomiModal';
import RankingEmpty from '../RankingEmpty';
import RankingLoadError from '../RankingLoadError';
import { queries } from '@/apis/queries';
import { useLeagueName } from '@/hooks/useLeagueName';
import type { LeagueGroupKey } from '../../types/league';
import type { RankerBomiTarget } from '../../types/rankerBomi';

interface LeagueMemberListProps {
  group: LeagueGroupKey;
  hasMembers: boolean;
  // 내 조를 보고 있을 때만 넘긴다. 닉네임은 겹치지 않아 내 줄을 찾는 데 쓴다.
  myNickname: string | null;
}

const LeagueMemberList = ({
  group,
  hasMembers,
  myNickname,
}: LeagueMemberListProps) => {
  const { t } = useTranslation();
  const { getLeagueName } = useLeagueName();
  // 봄이를 누른 회원 한 명만 모달 하나로 보여 준다
  const [selectedRanker, setSelectedRanker] = useState<RankerBomiTarget | null>(
    null,
  );
  const { modalRef, isOpen, openModal, closeModal } = useModal();
  const { data, isPending, isError, refetch } = useQuery({
    ...queries.leagueGroup(group),
    enabled: hasMembers,
  });

  const renderMembers = () => {
    if (!hasMembers)
      return <RankingEmpty message={t('ranking.league.emptyTier')} />;
    if (isPending) return <LeagueMemberListSkeleton />;
    if (isError) return <RankingLoadError onRetry={refetch} />;

    return (
      <Container
        aria-label={t('ranking.league.memberListLabel', {
          league: getLeagueName(group.tier),
        })}
      >
        {data.members.map((member) => (
          <LeagueMemberItem
            key={member.nickname}
            member={member}
            isMine={member.nickname === myNickname}
            onBomiClick={() => {
              setSelectedRanker({
                nickname: member.nickname,
                bomi: member.bomi ?? null,
                caption: t('ranking.bomi.leagueCaption', {
                  rank: member.rank,
                  score: member.score,
                }),
              });
              openModal();
            }}
          />
        ))}
      </Container>
    );
  };

  // 모달은 목록(ol) 밖에 두고, 목록이 다시 불러오는 중이나 오류로 바뀌어도 열린 모달이 사라지지 않게 늘 그린다
  return (
    <>
      {renderMembers()}
      <RankerBomiModal
        ranker={selectedRanker}
        modalRef={modalRef}
        isOpen={isOpen}
        closeModal={closeModal}
      />
    </>
  );
};

export default LeagueMemberList;

const Container = styled.ol`
  display: flex;
  gap: 2px;
  flex-direction: column;
`;

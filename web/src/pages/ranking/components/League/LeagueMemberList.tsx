import styled from '@emotion/styled';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import LeagueMemberItem from './LeagueMemberItem';
import LeagueMemberListSkeleton from './LeagueMemberListSkeleton';
import RankingEmpty from '../RankingEmpty';
import RankingLoadError from '../RankingLoadError';
import { queries } from '@/apis/queries';
import { useLeagueName } from '@/hooks/useLeagueName';
import type { LeagueGroupKey } from '../../types/league';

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
  const { data, isPending, isError, refetch } = useQuery({
    ...queries.leagueGroup(group),
    enabled: hasMembers,
  });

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
        />
      ))}
    </Container>
  );
};

export default LeagueMemberList;

const Container = styled.ol`
  display: flex;
  gap: 2px;
  flex-direction: column;
`;

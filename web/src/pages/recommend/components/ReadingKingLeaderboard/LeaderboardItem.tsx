import styled from '@emotion/styled';
import { useTranslation } from 'react-i18next';
import LeagueGem from '@/components/LeagueGem/LeagueGem';
import UserBadgeInfo from '@/components/UserBadgeInfo/UserBadgeInfo';
import { useLeagueName } from '@/hooks/useLeagueName';
import type { LeagueTier } from '@/apis/league/league.api';
import type { Badges } from '@/types/badges';

const RANK_ICON_MAP: Record<number, string> = {
  1: '👑',
  2: '🥈',
  3: '🥉',
};

interface LeaderboardItemProps {
  rank: number;
  name: string;
  countText: string;
  badges?: Badges;
  // 닉네임 뒤에 붙는 리그 보석. 리그에 참여하지 않으면 없다.
  leagueTier?: LeagueTier | null;
  isMine?: boolean;
}

const LeaderboardItem = ({
  rank,
  name,
  countText,
  badges,
  leagueTier = null,
  isMine = false,
}: LeaderboardItemProps) => {
  const { t } = useTranslation();
  const { getLeagueName } = useLeagueName();
  const displayName = leagueTier
    ? `${name} (${getLeagueName(leagueTier)})`
    : name;

  return (
    <Container
      role="listitem"
      tabIndex={0}
      aria-label={t('recommend.leaderboard.itemLabel', {
        rank,
        name: displayName,
        countText,
      })}
    >
      <ContentWrapper>
        <RankIconWrapper aria-hidden="true">
          {RANK_ICON_MAP[rank] ?? `#${rank}`}
        </RankIconWrapper>

        <UserInfoBox aria-hidden="true">
          <NameRow>
            <UserName isMine={isMine}>{name}</UserName>
            {leagueTier && <LeagueGem tier={leagueTier} size={20} />}
          </NameRow>
          <ReadCount>{countText}</ReadCount>
        </UserInfoBox>
      </ContentWrapper>

      <UserBadgeInfo badges={badges} />
    </Container>
  );
};

export default LeaderboardItem;

export const Container = styled.div`
  border-radius: 12px;

  display: flex;
  gap: 8px;
  align-items: center;
  justify-content: space-between;
`;

const ContentWrapper = styled.div`
  min-width: 0;

  display: flex;
  gap: 10px;
  align-items: center;
`;

export const RankIconWrapper = styled.div`
  width: 24px;
  height: 24px;

  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;

  color: ${({ theme }) => theme.colors.textTertiary};
  font: ${({ theme }) => theme.fonts.t3Regular};
`;

export const UserInfoBox = styled.div`
  min-width: 0;

  display: flex;
  gap: 2px;
  flex-direction: column;
`;

const NameRow = styled.div`
  min-width: 0;

  display: flex;
  gap: 4px;
  align-items: center;
`;

const UserName = styled.p<{ isMine: boolean }>`
  overflow: hidden;

  color: ${({ isMine, theme }) =>
    isMine ? theme.colors.primaryDark : theme.colors.textPrimary};
  font: ${({ isMine, theme }) =>
    isMine ? theme.fonts.t5Bold : theme.fonts.t5Regular};
  white-space: nowrap;

  text-overflow: ellipsis;
`;

const ReadCount = styled.p`
  color: ${({ theme }) => theme.colors.textTertiary};
  font: ${({ theme }) => theme.fonts.t3Regular};
`;

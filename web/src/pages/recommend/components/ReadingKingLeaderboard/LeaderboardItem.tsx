import styled from '@emotion/styled';
import { useTranslation } from 'react-i18next';
import UserBadgeInfo from './UserBadgeInfo';
import type { Badges } from '../../types/badges';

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
}

const LeaderboardItem = ({
  rank,
  name,
  countText,
  badges,
}: LeaderboardItemProps) => {
  const { t } = useTranslation();
  return (
    <Container
      role="listitem"
      tabIndex={0}
      aria-label={t('recommend.leaderboard.itemLabel', {
        rank,
        name,
        countText,
      })}
    >
      <ContentWrapper>
        <RankIconWrapper aria-hidden="true">
          {RANK_ICON_MAP[rank] ?? `#${rank}`}
        </RankIconWrapper>

        <UserInfoBox aria-hidden="true">
          <UserName>{name}</UserName>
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
  align-items: center;
  justify-content: space-between;
`;

const ContentWrapper = styled.div`
  display: flex;
  gap: 10px;
  align-items: center;
`;

export const RankIconWrapper = styled.div`
  width: 24px;
  height: 24px;

  display: flex;
  align-items: center;
  justify-content: center;

  color: ${({ theme }) => theme.colors.textTertiary};
  font: ${({ theme }) => theme.fonts.t3Regular};
`;

export const UserInfoBox = styled.div`
  display: flex;
  gap: 2px;
  flex-direction: column;
`;

const UserName = styled.p`
  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t5Regular};
`;

const ReadCount = styled.p`
  color: ${({ theme }) => theme.colors.textTertiary};
  font: ${({ theme }) => theme.fonts.t3Regular};
`;

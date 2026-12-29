import { useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useTranslation } from 'react-i18next';
import MyTag from '../MyTag';
import RankerBomi from '../RankerBomi';
import RankMovement from '../RankMovement';
import LeagueGem from '@/components/LeagueGem/LeagueGem';
import { MOBILE_HORIZONTAL_PADDING } from '@/components/PageLayout/PageLayout.constants';
import UserBadgeInfo from '@/components/UserBadgeInfo/UserBadgeInfo';
import { useLeagueName } from '@/hooks/useLeagueName';
import type { ReadingKingRank } from '../../types/readingKing';

interface ReadingKingItemProps {
  item: ReadingKingRank;
  isMine: boolean;
  onBomiClick: () => void;
}

const ReadingKingItem = ({
  item,
  isMine,
  onBomiClick,
}: ReadingKingItemProps) => {
  const { t } = useTranslation();
  const { getLeagueName } = useLeagueName();
  const device = useDevice();
  const {
    rank,
    nickname,
    rowText,
    leagueTier,
    badges,
    bomi,
    rankChange = null,
    isNew = false,
  } = item;

  return (
    <Container isMine={isMine} isPhone={device === 'mobile'}>
      <RankWrapper>
        <Rank>{rank}</Rank>
        <RankMovement rankChange={rankChange} isNew={isNew} />
      </RankWrapper>
      <BomiButton
        type="button"
        aria-label={t('ranking.bomi.view', { nickname })}
        onClick={onBomiClick}
      >
        <RankerBomi bomi={bomi} size={44} variant="face" />
      </BomiButton>
      <ContentWrapper>
        <NameRow>
          <Nickname isMine={isMine}>{nickname}</Nickname>
          {leagueTier && (
            <LeagueGem
              tier={leagueTier}
              size={20}
              alt={getLeagueName(leagueTier)}
            />
          )}
          {isMine && <MyTag />}
        </NameRow>
        <Description>{rowText}</Description>
      </ContentWrapper>
      <UserBadgeInfo badges={badges} />
    </Container>
  );
};

export default ReadingKingItem;

/* 내 줄은 배경을 좌우로 넓힌다. 휴대폰은 화면 양 끝까지 이어지고, 더 넓은 화면은 모서리를 둥글린다. */
const Container = styled.li<{ isMine: boolean; isPhone: boolean }>`
  min-height: 60px;
  margin: ${({ isMine }) =>
    isMine ? `0 -${MOBILE_HORIZONTAL_PADDING}px` : '0'};
  padding: ${({ isMine }) =>
    isMine ? `8px ${MOBILE_HORIZONTAL_PADDING}px` : '8px 0'};
  border-bottom: 1px solid
    ${({ isMine, theme }) => (isMine ? 'transparent' : theme.colors.dividers)};
  border-radius: ${({ isMine, isPhone }) =>
    isMine && !isPhone ? '12px' : '0'};

  display: flex;
  gap: 12px;
  align-items: center;

  background: ${({ isMine, theme }) =>
    isMine ? theme.colors.primaryInfo : 'transparent'};
`;

const RankWrapper = styled.div`
  min-width: 28px;

  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  align-items: center;
`;

const Rank = styled.span`
  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t5Bold};
`;

// 카탈로그를 받기 전에도 줄 높이와 글자 위치가 흔들리지 않게 자리를 잡아 둔다
const BomiButton = styled.button`
  width: 44px;
  height: 44px;
  border-radius: 50%;

  flex-shrink: 0;
`;

const ContentWrapper = styled.div`
  min-width: 0;

  display: flex;
  gap: 2px;
  flex: 1;
  flex-direction: column;
`;

const NameRow = styled.div`
  min-width: 0;

  display: flex;
  gap: 4px;
  align-items: center;
`;

const Nickname = styled.p<{ isMine: boolean }>`
  overflow: hidden;

  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ isMine, theme }) =>
    isMine ? theme.fonts.t5Bold : theme.fonts.t5Regular};
  white-space: nowrap;

  text-overflow: ellipsis;
`;

const Description = styled.p`
  color: ${({ theme }) => theme.colors.textTertiary};
  font: ${({ theme }) => theme.fonts.t3Regular};
`;

import styled from '@emotion/styled';
import { useTranslation } from 'react-i18next';
import { MEDAL_IMAGES } from '../../constants/medal';
import MyTag from '../MyTag';
import RankerBomi from '../RankerBomi';
import type { LeagueGroupMember } from '@/apis/league/league.api';

interface LeagueMemberItemProps {
  member: LeagueGroupMember;
  isMine: boolean;
  onBomiClick: () => void;
}

const LeagueMemberItem = ({
  member,
  isMine,
  onBomiClick,
}: LeagueMemberItemProps) => {
  const { t } = useTranslation();
  const { rank, nickname, score, bomi } = member;
  const medalImage = MEDAL_IMAGES[rank];

  return (
    <Container isMine={isMine}>
      <Rank>
        {medalImage ? (
          <Medal src={medalImage} alt={t('ranking.league.rank', { rank })} />
        ) : (
          rank
        )}
      </Rank>
      <BomiButton
        type="button"
        aria-label={t('ranking.bomi.view', { nickname })}
        onClick={onBomiClick}
      >
        <RankerBomi bomi={bomi ?? null} size={36} variant="face" />
      </BomiButton>
      <NameWrapper>
        <Nickname isMine={isMine}>{nickname}</Nickname>
        {isMine && <MyTag />}
      </NameWrapper>
      <Score>
        {score}
        <Unit> XP</Unit>
      </Score>
    </Container>
  );
};

export default LeagueMemberItem;

/* 내 줄은 봄봄 주황을 아주 옅게 깐다(16 ≈ 9%). */
const Container = styled.li<{ isMine: boolean }>`
  min-height: 52px;
  padding: 4px 8px;
  border-radius: 16px;

  display: flex;
  gap: 12px;
  align-items: center;

  background: ${({ isMine, theme }) =>
    isMine ? `${theme.colors.primaryBomBom}16` : 'transparent'};
`;

const Rank = styled.span`
  min-width: 28px;

  display: flex;
  flex-shrink: 0;
  justify-content: center;

  color: ${({ theme }) => theme.colors.textTertiary};
  font: ${({ theme }) => theme.fonts.t5Bold};
`;

// 카탈로그를 받기 전에도 줄 높이와 글자 위치가 흔들리지 않게 자리를 잡아 둔다
const BomiButton = styled.button`
  width: 36px;
  height: 36px;
  border-radius: 50%;

  flex-shrink: 0;
`;

const Medal = styled.img`
  width: 28px;
  height: 28px;
`;

const NameWrapper = styled.div`
  min-width: 0;

  display: flex;
  gap: 4px;
  flex: 1;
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

const Score = styled.p`
  flex-shrink: 0;

  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t5Bold};

  font-variant-numeric: tabular-nums;
`;

const Unit = styled.span`
  color: ${({ theme }) => theme.colors.textTertiary};
  font: ${({ theme }) => theme.fonts.t2Bold};
`;

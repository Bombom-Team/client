import styled from '@emotion/styled';
import { useTranslation } from 'react-i18next';
import LeaguePetAvatar from './LeaguePetAvatar';
import { MEDAL_IMAGES } from '../../constants/medal';
import MyTag from '../MyTag';
import type { LeagueGroupMember } from '@/apis/league/league.api';

interface LeagueMemberItemProps {
  member: LeagueGroupMember;
  isMine: boolean;
}

const LeagueMemberItem = ({ member, isMine }: LeagueMemberItemProps) => {
  const { t } = useTranslation();
  const { rank, nickname, score, petLevel } = member;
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
      <LeaguePetAvatar petLevel={petLevel} index={rank - 1} isMine={isMine} />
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

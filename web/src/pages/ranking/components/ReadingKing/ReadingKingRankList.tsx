import styled from '@emotion/styled';
import { useTranslation } from 'react-i18next';
import Podium from './Podium';
import ReadingKingItem from './ReadingKingItem';
import RankingEmpty from '../RankingEmpty';
import { useAuth } from '@/contexts/AuthContext';
import type { ReadingKingRank } from '../../types/readingKing';

const PODIUM_SIZE = 3;

interface ReadingKingRankListProps {
  ranks: ReadingKingRank[];
}

const ReadingKingRankList = ({ ranks }: ReadingKingRankListProps) => {
  const { t } = useTranslation();
  const { userProfile } = useAuth();

  if (ranks.length === 0)
    return <RankingEmpty message={t('ranking.status.emptyReadingKing')} />;

  const podiumRanks = ranks.slice(0, PODIUM_SIZE);
  const listRanks = ranks.slice(PODIUM_SIZE);

  return (
    <Container>
      <Podium ranks={podiumRanks} />
      {listRanks.length > 0 && (
        <RankList start={PODIUM_SIZE + 1}>
          {listRanks.map((item) => (
            <ReadingKingItem
              key={item.nickname}
              item={item}
              isMine={item.nickname === userProfile?.nickname}
            />
          ))}
        </RankList>
      )}
    </Container>
  );
};

export default ReadingKingRankList;

const Container = styled.div`
  display: flex;
  gap: 8px;
  flex-direction: column;
`;

const RankList = styled.ol`
  display: flex;
  flex-direction: column;
`;

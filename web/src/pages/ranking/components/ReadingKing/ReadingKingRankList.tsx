import styled from '@emotion/styled';
import { useTranslation } from 'react-i18next';
import Podium from './Podium';
import ReadingKingItem from './ReadingKingItem';
import { useShowMoreRanks } from '../../hooks/useShowMoreRanks';
import RankingEmpty from '../RankingEmpty';
import RankList from '../RankList';
import ShowMoreRanksButton from '../ShowMoreRanksButton';
import { useAuth } from '@/contexts/AuthContext';
import type { ReadingKingRank } from '../../types/readingKing';

const PODIUM_SIZE = 3;

interface ReadingKingRankListProps {
  ranks: ReadingKingRank[];
}

const ReadingKingRankList = ({ ranks }: ReadingKingRankListProps) => {
  const { t } = useTranslation();
  const { userProfile } = useAuth();
  const { visibleRanks, nextRange, showMore } = useShowMoreRanks(ranks);

  if (ranks.length === 0)
    return <RankingEmpty message={t('ranking.status.emptyReadingKing')} />;

  const podiumRanks = visibleRanks.slice(0, PODIUM_SIZE);
  const listRanks = visibleRanks.slice(PODIUM_SIZE);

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
      {nextRange && (
        <ShowMoreRanksButton
          start={nextRange.start}
          end={nextRange.end}
          onClick={showMore}
        />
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

import { useModal } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import Podium from './Podium';
import ReadingKingItem from './ReadingKingItem';
import { useShowMoreRanks } from '../../hooks/useShowMoreRanks';
import RankerBomiModal from '../RankerBomiModal';
import RankingEmpty from '../RankingEmpty';
import RankList from '../RankList';
import ShowMoreRanksButton from '../ShowMoreRanksButton';
import { useAuth } from '@/contexts/AuthContext';
import type { RankerBomiTarget } from '../../types/rankerBomi';
import type { ReadingKingRank } from '../../types/readingKing';

const PODIUM_SIZE = 3;

interface ReadingKingRankListProps {
  ranks: ReadingKingRank[];
}

const ReadingKingRankList = ({ ranks }: ReadingKingRankListProps) => {
  const { t } = useTranslation();
  const { userProfile } = useAuth();
  const { visibleRanks, nextRange, showMore } = useShowMoreRanks(ranks);
  // 봄이를 누른 회원 한 명만 모달 하나로 보여 준다
  const [selectedRanker, setSelectedRanker] = useState<RankerBomiTarget | null>(
    null,
  );
  const { modalRef, isOpen, openModal, closeModal } = useModal();

  const handleBomiClick = ({
    nickname,
    bomi,
    rank,
    rowText,
  }: ReadingKingRank) => {
    setSelectedRanker({
      nickname,
      bomi,
      caption: t('ranking.bomi.readingKingCaption', { rank, detail: rowText }),
    });
    openModal();
  };

  const podiumRanks = visibleRanks.slice(0, PODIUM_SIZE);
  const listRanks = visibleRanks.slice(PODIUM_SIZE);

  // 순위가 비어도 열린 모달이 사라지지 않게 모달은 늘 그린다
  const modal = (
    <RankerBomiModal
      ranker={selectedRanker}
      modalRef={modalRef}
      isOpen={isOpen}
      closeModal={closeModal}
    />
  );

  if (ranks.length === 0) {
    return (
      <>
        <RankingEmpty message={t('ranking.status.emptyReadingKing')} />
        {modal}
      </>
    );
  }

  return (
    <Container>
      <Podium ranks={podiumRanks} onBomiClick={handleBomiClick} />
      {listRanks.length > 0 && (
        <RankList start={PODIUM_SIZE + 1}>
          {listRanks.map((item) => (
            <ReadingKingItem
              key={item.nickname}
              item={item}
              isMine={item.nickname === userProfile?.nickname}
              onBomiClick={() => handleBomiClick(item)}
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
      {modal}
    </Container>
  );
};

export default ReadingKingRankList;

const Container = styled.div`
  display: flex;
  gap: 8px;
  flex-direction: column;
`;

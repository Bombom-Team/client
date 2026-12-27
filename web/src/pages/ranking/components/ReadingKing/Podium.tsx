import styled from '@emotion/styled';
import { useTranslation } from 'react-i18next';
import PodiumCard from './PodiumCard';
import type { ReadingKingRank } from '../../types/readingKing';

interface PodiumProps {
  // 앞에서부터 1~3위. 세 명이 안 될 수도 있다.
  ranks: ReadingKingRank[];
}

const Podium = ({ ranks }: PodiumProps) => {
  const { t } = useTranslation();

  return (
    <Container aria-label={t('ranking.readingKing.podiumLabel')}>
      {ranks.map((item, index) => (
        <PodiumCard key={item.nickname} item={item} position={index + 1} />
      ))}
    </Container>
  );
};

export default Podium;

/* 가운데가 1등이라 2·1·3 순서로 보인다. 읽는 순서는 1·2·3이라 칸 위치는 PodiumCard가 정한다. */
const Container = styled.ol`
  padding-top: 20px;

  display: grid;
  gap: 8px;
  align-items: end;

  grid-template-columns: minmax(0, 1fr) minmax(0, 1.1fr) minmax(0, 1fr);
`;

import styled from '@emotion/styled';
import { useTranslation } from 'react-i18next';
import PodiumCard from './PodiumCard';
import {
  getNicknameLength,
  getPodiumNickname,
} from '../../utils/podiumNickname';
import { MOBILE_HORIZONTAL_PADDING } from '@/components/PageLayout/PageLayout.constants';
import type { ReadingKingRank } from '../../types/readingKing';

interface PodiumProps {
  // 앞에서부터 1~3위. 세 명이 안 될 수도 있다.
  ranks: ReadingKingRank[];
  onBomiClick: (item: ReadingKingRank) => void;
}

const Podium = ({ ranks, onBomiClick }: PodiumProps) => {
  const { t } = useTranslation();
  const nicknames = ranks.map(({ nickname }) => getPodiumNickname(nickname));
  const centerNicknameLength = getNicknameLength(nicknames.slice(0, 1));
  // 양옆 두 이름은 크기가 어긋나 보이지 않게 긴 쪽에 맞춘다
  const sideNicknameLength = getNicknameLength(nicknames.slice(1));

  return (
    <Container aria-label={t('ranking.readingKing.podiumLabel')}>
      {ranks.map((item, index) => (
        <PodiumCard
          key={item.nickname}
          item={item}
          position={index + 1}
          nicknameLength={
            index === 0 ? centerNicknameLength : sideNicknameLength
          }
          onBomiClick={() => onBomiClick(item)}
        />
      ))}
    </Container>
  );
};

export default Podium;

/* 가운데가 1등이라 2·1·3 순서로 보인다. 읽는 순서는 1·2·3이라 칸 위치는 PodiumCard가 정한다.
   칸 너비는 닉네임이 들어갈 만큼이라 글자 크기(rem)를 따른다.
   책 그림자가 칸 밖까지 나가므로, 화면 끝에서 잘리도록 페이지 여백만큼 넓혀 가로 스크롤을 막는다. */
const Container = styled.ol`
  overflow: hidden;
  margin: -8px -${MOBILE_HORIZONTAL_PADDING}px 0;
  padding: 0 ${MOBILE_HORIZONTAL_PADDING}px;

  display: grid;
  justify-content: center;

  grid-template-columns: minmax(0, 7.75rem) minmax(0, 8.5rem) minmax(0, 7.75rem);
  isolation: isolate;
`;

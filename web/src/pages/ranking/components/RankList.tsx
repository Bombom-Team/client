import { keyframes } from '@emotion/react';
import styled from '@emotion/styled';
import { RANK_LIST_PAGE_SIZE } from '../constants/rankList';
import type { PropsWithChildren } from 'react';

interface RankListProps {
  // 첫 줄의 차례. 시상대를 따로 그리는 목록은 4부터 시작한다.
  start?: number;
}

const RankList = ({
  start = 1,
  children,
}: PropsWithChildren<RankListProps>) => (
  <Container start={start} revealFrom={RANK_LIST_PAGE_SIZE - start + 2}>
    {children}
  </Container>
);

export default RankList;

const revealRow = keyframes`
  from {
    opacity: 0;
    transform: translateY(8px);
  }
`;

/* 처음부터 보이는 줄은 그대로 두고, 더 보기로 이어 붙은 줄만 살짝 올라오며 나타난다. */
const Container = styled.ol<{ revealFrom: number }>`
  display: flex;
  flex-direction: column;

  @media (prefers-reduced-motion: no-preference) {
    & > li:nth-of-type(n + ${({ revealFrom }) => revealFrom}) {
      animation: ${revealRow} 0.3s ease-out;
    }
  }
`;

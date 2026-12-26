import styled from '@emotion/styled';
import type { PropsWithChildren } from 'react';

// 목록 아래의 집계 기준 설명
const RankingNote = ({ children }: PropsWithChildren) => (
  <Container>{children}</Container>
);

export default RankingNote;

const Container = styled.p`
  color: ${({ theme }) => theme.colors.textTertiary};
  font: ${({ theme }) => theme.fonts.t2Regular};

  word-break: keep-all;
`;

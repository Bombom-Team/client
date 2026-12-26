import styled from '@emotion/styled';
import type { PropsWithChildren } from 'react';

// 탭 아래에서 무엇을 기준으로 매긴 순위인지 알려 주는 한 줄
const RankingCaption = ({ children }: PropsWithChildren) => (
  <Container>{children}</Container>
);

export default RankingCaption;

const Container = styled.p`
  min-height: 16px;

  display: flex;
  gap: 4px;
  align-items: center;

  color: ${({ theme }) => theme.colors.textTertiary};
  font: ${({ theme }) => theme.fonts.t3Regular};
`;

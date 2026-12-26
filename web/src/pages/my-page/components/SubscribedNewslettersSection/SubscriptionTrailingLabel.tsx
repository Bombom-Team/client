import styled from '@emotion/styled';
import type { PropsWithChildren } from 'react';

interface SubscriptionTrailingLabelProps {
  // 사용자가 직접 마무리해야 하는 줄만 주황으로 드러낸다
  isAttention?: boolean;
}

// 줄 전체가 버튼이라, 이 표시는 누를 수 있다는 것만 알려 주고 따로 동작하지 않는다
const SubscriptionTrailingLabel = ({
  isAttention = false,
  children,
}: PropsWithChildren<SubscriptionTrailingLabelProps>) => {
  return <Container isAttention={isAttention}>{children}</Container>;
};

export default SubscriptionTrailingLabel;

const Container = styled.span<{ isAttention: boolean }>`
  padding: ${({ isAttention }) => (isAttention ? '6px 12px' : '8px 0 8px 8px')};
  border-radius: 8px;

  flex-shrink: 0;

  background-color: ${({ isAttention, theme }) =>
    isAttention ? theme.colors.primaryBomBom : 'transparent'};
  color: ${({ isAttention, theme }) =>
    isAttention ? theme.colors.white : theme.colors.textSecondary};
  font: ${({ isAttention, theme }) =>
    isAttention ? theme.fonts.t4SemiBold : theme.fonts.t5Regular};
  white-space: nowrap;
`;

import styled from '@emotion/styled';
import type { ComponentProps } from 'react';

// 모든 동작은 같은 글꼴을 쓰고, 사용자가 마무리해야 하는 동작(accent)만 색으로 구분한다
type SubscriptionActionTone = 'default' | 'accent';

interface SubscriptionActionButtonProps extends ComponentProps<'button'> {
  tone?: SubscriptionActionTone;
}

const SubscriptionActionButton = ({
  tone = 'default',
  type = 'button',
  ...props
}: SubscriptionActionButtonProps) => {
  return <Container type={type} tone={tone} {...props} />;
};

export default SubscriptionActionButton;

const Container = styled.button<{ tone: SubscriptionActionTone }>`
  padding: 8px;

  color: ${({ tone, theme }) =>
    tone === 'accent'
      ? theme.colors.primaryBomBom
      : theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t5Regular};
  white-space: nowrap;

  &:disabled {
    color: ${({ theme }) => theme.colors.disabledText};
    cursor: default;
  }
`;

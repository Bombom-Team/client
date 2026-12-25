import styled from '@emotion/styled';
import type { ComponentProps } from 'react';

// default: 구독 취소처럼 조용한 동작, strong: 수정처럼 주된 동작, accent: 사용자가 마무리해야 하는 동작
type SubscriptionActionTone = 'default' | 'strong' | 'accent';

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

  color: ${({ tone, theme }) => {
    if (tone === 'strong') return theme.colors.textPrimary;
    if (tone === 'accent') return theme.colors.primaryBomBom;
    return theme.colors.textSecondary;
  }};
  font: ${({ tone, theme }) =>
    tone === 'default' ? theme.fonts.t5Regular : theme.fonts.t5SemiBold};
  white-space: nowrap;

  &:disabled {
    color: ${({ theme }) => theme.colors.disabledText};
    cursor: default;
  }
`;

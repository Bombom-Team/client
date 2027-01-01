import { Button } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';

interface SubscriptionRowButtonProps {
  label: string;
  newsletterName: string;
  // 사용자가 직접 마무리해야 하는 줄만 주황으로 드러낸다
  isAttention?: boolean;
  disabled?: boolean;
  onClick: () => void;
}

// 같은 문구의 버튼이 줄마다 반복되므로, 스크린리더에는 어떤 뉴스레터의 버튼인지 함께 알린다
const SubscriptionRowButton = ({
  label,
  newsletterName,
  isAttention = false,
  disabled,
  onClick,
}: SubscriptionRowButtonProps) => {
  return (
    <Container
      variant={isAttention ? 'filled' : 'outlined'}
      aria-label={`${label}, ${newsletterName}`}
      disabled={disabled}
      onClick={onClick}
    >
      {label}
    </Container>
  );
};

export default SubscriptionRowButton;

const Container = styled(Button)`
  min-height: 36px;
  padding: 8px 12px;
  border-radius: 8px;

  flex-shrink: 0;

  font: ${({ theme }) => theme.fonts.t4SemiBold};
  white-space: nowrap;
`;

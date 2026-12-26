import styled from '@emotion/styled';
import { EllipsisVertical } from 'lucide-react';
import { MY_PAGE_ICON_STROKE_WIDTH } from '../../constants/icon';

interface SubscriptionMoreButtonProps {
  label: string;
  onClick: () => void;
}

// 구독 취소처럼 되돌리기 어려운 동작은 줄 이동과 분리해 이 버튼 뒤에 둔다
const SubscriptionMoreButton = ({
  label,
  onClick,
}: SubscriptionMoreButtonProps) => {
  return (
    <Container type="button" aria-label={label} onClick={onClick}>
      <EllipsisVertical
        size={20}
        strokeWidth={MY_PAGE_ICON_STROKE_WIDTH}
        aria-hidden
      />
    </Container>
  );
};

export default SubscriptionMoreButton;

const Container = styled.button`
  padding: 4px;
  border-radius: 8px;

  display: flex;

  color: ${({ theme }) => theme.colors.icons};

  &:active {
    background-color: ${({ theme }) => theme.colors.backgroundHover};
  }
`;

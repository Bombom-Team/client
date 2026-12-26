import { Button } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';

interface SubscriptionAction {
  label: string;
  onClick: () => void;
  // 사용자가 직접 마무리해야 하는 동작만 주황으로 채운다
  isAttention?: boolean;
}

interface SubscriptionActionListProps {
  // 동작 버튼 대신 또는 함께 보여 줄 상태 안내(취소 중, 봄봄에서 취소할 수 없음 등)
  notice?: string;
  actions?: SubscriptionAction[];
}

// 뉴스레터 상세의 구독 방법·구독하기 버튼 자리에 구독 수정·취소를 보여 준다
const SubscriptionActionList = ({
  notice,
  actions = [],
}: SubscriptionActionListProps) => {
  return (
    <Container>
      {notice && <Notice>{notice}</Notice>}
      {actions.map(({ label, onClick, isAttention }) => (
        <ActionButton
          key={label}
          variant={isAttention ? 'filled' : 'outlined'}
          onClick={onClick}
        >
          {label}
        </ActionButton>
      ))}
    </Container>
  );
};

export default SubscriptionActionList;

const Container = styled.div`
  display: flex;
  gap: 8px;
  flex-direction: column;
`;

const Notice = styled.p`
  padding: 12px 16px;
  border-radius: 12px;

  background-color: ${({ theme }) => theme.colors.backgroundHover};
  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t5Regular};

  word-break: keep-all;
`;

const ActionButton = styled(Button)`
  width: 100%;
  min-height: 48px;
  border-radius: 12px;

  font: ${({ theme }) => theme.fonts.t5SemiBold};
`;

import { Button, useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useTranslation } from 'react-i18next';

const MODAL_CONTENT_KEY = {
  UNSUBSCRIBE: 'unsubscribe',
  MANUAL: 'manual',
  REMOVE: 'remove',
} as const;

interface NewsletterUnsubscribeModalProps {
  onClose: () => void;
  onConfirm: () => void;
  // MANUAL에서 이미 메일 등으로 취소한 사용자가 목록 제거로 넘어갈 때
  onAlreadyDone?: () => void;
  type: keyof typeof MODAL_CONTENT_KEY;
}

const NewsletterUnsubscribeModal = ({
  onClose,
  onConfirm,
  onAlreadyDone,
  type,
}: NewsletterUnsubscribeModalProps) => {
  const { t } = useTranslation();
  const device = useDevice();
  const isMobile = device === 'mobile';
  const contentKey = MODAL_CONTENT_KEY[type];

  return (
    <Container isMobile={isMobile}>
      <TextWrapper>
        <Title>{t(`my.subscriptions.modal.${contentKey}.title`)}</Title>
        <Description>
          {t(`my.subscriptions.modal.${contentKey}.description`)}
        </Description>
      </TextWrapper>

      {/* 보조 동작을 왼쪽, 이어서 할 동작을 오른쪽에 채워 둔다 */}
      <ButtonRow>
        {type === 'MANUAL' ? (
          <ModalButton variant="outlined" onClick={onAlreadyDone}>
            {t('my.subscriptions.modal.manual.alreadyDone')}
          </ModalButton>
        ) : (
          <ModalButton variant="outlined" onClick={onClose}>
            {t('my.subscriptions.close')}
          </ModalButton>
        )}
        <ModalButton variant="filled" onClick={onConfirm}>
          {t(`my.subscriptions.modal.${contentKey}.confirm`)}
        </ModalButton>
      </ButtonRow>
    </Container>
  );
};

export default NewsletterUnsubscribeModal;

// 모달은 내용 폭만큼 줄어들어 글이 좁게 꺾이므로 너비를 정해 둔다.
// 작은 화면에서는 모달 최대 너비(90vw)에서 안쪽 여백을 뺀 만큼까지만 차지한다.
const Container = styled.div<{ isMobile: boolean }>`
  width: ${({ isMobile }) =>
    isMobile ? 'min(280px, calc(90vw - 48px))' : '400px'};

  display: flex;
  gap: 24px;
  flex-direction: column;

  word-break: keep-all;
`;

const TextWrapper = styled.div`
  display: flex;
  gap: 8px;
  flex-direction: column;
`;

const Title = styled.h2`
  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t8Bold};
`;

const Description = styled.p`
  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t5Regular};
`;

const ButtonRow = styled.div`
  display: flex;
  gap: 8px;
`;

const ModalButton = styled(Button)`
  min-height: 48px;
  border-radius: 12px;

  flex: 1;

  font: ${({ theme }) => theme.fonts.t5SemiBold};
`;

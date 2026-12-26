import { Button, Modal, useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useNavigate } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { useNavigateToLogin } from '../../hooks/useNavigateToLogin';
import type { Ref } from 'react';
import petImage from '#/assets/avif/pet-lv6.avif';

interface AgeGateModalProps {
  modalRef: Ref<HTMLDivElement | null>;
  isOpen: boolean;
  closeModal: () => void;
  isLoggedIn: boolean;
  onLaterClick: () => void;
}

// 연령별 순위를 보려면 필요한 다음 한 단계(로그인 또는 생년월일 등록)만 안내한다.
const AgeGateModal = ({
  modalRef,
  isOpen,
  closeModal,
  isLoggedIn,
  onLaterClick,
}: AgeGateModalProps) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const navigateToLogin = useNavigateToLogin();
  const device = useDevice();
  const isPC = device === 'pc';

  const handleActionClick = () => {
    closeModal();
    if (isLoggedIn) navigate({ to: '/my/profile' });
    else navigateToLogin();
  };

  return (
    <Modal
      trackingName="ranking_age_gate"
      modalRef={modalRef}
      isOpen={isOpen}
      closeModal={closeModal}
      position={isPC ? 'center' : 'bottom'}
      showCloseButton={false}
    >
      <Container isPC={isPC}>
        <PetImage src={petImage} alt="" />
        <Title>
          {isLoggedIn
            ? t('ranking.newsletter.gate.birthDateTitle')
            : t('ranking.newsletter.gate.loginTitle')}
        </Title>
        <Description>
          {isLoggedIn
            ? t('ranking.newsletter.gate.birthDateDescription')
            : t('ranking.newsletter.gate.loginDescription')}
        </Description>
        <ActionButton onClick={handleActionClick}>
          {isLoggedIn
            ? t('ranking.newsletter.gate.registerBirthDate')
            : t('ranking.newsletter.gate.login')}
        </ActionButton>
        <LaterButton variant="transparent" onClick={onLaterClick}>
          {t('ranking.newsletter.gate.later')}
        </LaterButton>
      </Container>
    </Modal>
  );
};

export default AgeGateModal;

const Container = styled.div<{ isPC: boolean }>`
  width: ${({ isPC }) => (isPC ? '360px' : '100%')};
  max-width: 100%;
  padding: ${({ isPC, theme }) =>
    isPC ? '0' : `0 4px ${theme.safeArea.bottom}`};

  display: flex;
  flex-direction: column;
  align-items: center;

  text-align: center;
`;

const PetImage = styled.img`
  width: 72px;
  height: 72px;

  object-fit: contain;
`;

const Title = styled.h2`
  margin-top: 8px;

  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t7Bold};

  word-break: keep-all;
`;

const Description = styled.p`
  margin-top: 8px;

  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t5Regular};

  word-break: keep-all;
`;

const ActionButton = styled(Button)`
  width: 100%;
  min-height: 52px;
  margin-top: 20px;

  font: ${({ theme }) => theme.fonts.t6Bold};
`;

const LaterButton = styled(Button)`
  min-height: 44px;
  margin-top: 4px;

  color: ${({ theme }) => theme.colors.textTertiary};
  font: ${({ theme }) => theme.fonts.t5Bold};
`;

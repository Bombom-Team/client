import { Button, Modal } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useTranslation } from 'react-i18next';
import { useAppInstallPrompt } from '@/hooks/useAppInstallPrompt';
import logo from '#/assets/avif/logo.avif';

const AppInstallPromptModal = () => {
  const { t } = useTranslation();
  const {
    modalRef,
    isShowModal,
    handleInstallClick,
    handleLaterClick,
    handleCloseModal,
  } = useAppInstallPrompt();

  return (
    <Modal
      trackingName="app_install"
      modalRef={modalRef}
      isOpen={isShowModal}
      closeModal={handleCloseModal}
      position="bottom"
      showCloseButton={false}
      showBackdrop={true}
    >
      <Container>
        <ContentWrapper>
          <LogoSection>
            <LogoImage
              src={logo}
              alt={t('components.appInstallPrompt.logoAlt')}
            />
          </LogoSection>
          <TextWrapper>
            <MainText>{t('components.appInstallPrompt.title')}</MainText>
            <SubText>{t('components.appInstallPrompt.subtitle')}</SubText>
          </TextWrapper>
        </ContentWrapper>
        <ButtonSection>
          <InstallAppButton onClick={handleInstallClick}>
            {t('components.appInstallPrompt.openApp')}
          </InstallAppButton>
          <UseMobileWebButton onClick={handleLaterClick} variant="outlined">
            {t('components.appInstallPrompt.stayOnWeb')}
          </UseMobileWebButton>
        </ButtonSection>
      </Container>
    </Modal>
  );
};

export default AppInstallPromptModal;

const Container = styled.div`
  width: 100%;

  display: flex;
  gap: 24px;
  flex-direction: column;
`;

const ContentWrapper = styled.div`
  display: flex;
  gap: 20px;
  align-items: center;
`;

const LogoSection = styled.div`
  overflow: hidden;
  width: 96px;
  height: 96px;
  border-radius: 24px;

  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;

  background: ${({ theme }) => theme.colors.primaryBomBom};
`;

const LogoImage = styled.img`
  width: 72px;
  height: 72px;

  object-fit: contain;
`;

const TextWrapper = styled.div`
  display: flex;
  gap: 4px;
  flex: 1;
  flex-direction: column;
`;

const MainText = styled.h2`
  margin: 0;

  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t10Bold};
`;

const SubText = styled.p`
  margin: 0;

  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t7Bold};
`;

const ButtonSection = styled.div`
  display: flex;
  gap: 12px;
  flex-direction: column;
`;

const InstallAppButton = styled(Button)`
  width: 100%;
  font: ${({ theme }) => theme.fonts.t7Bold};
`;

const UseMobileWebButton = styled(Button)`
  width: 100%;
  font: ${({ theme }) => theme.fonts.t6Regular};
`;

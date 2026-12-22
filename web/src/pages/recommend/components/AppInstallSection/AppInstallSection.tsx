import { theme } from '@bombom/shared';
import { Flex, useModal, Text, useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { observeExposure } from '@/libs/posthog/exposure';
import { trackPostHogEvent } from '@/libs/posthog/posthog';
import QRCodeModal from '@/pages/recommend/components/QRCodeModal/QRCodeModal';
import { downloadApp } from '@/utils/downloadApp';
import type { StoreType } from '@/pages/recommend/components/PromotionBanner/PromotionBanner.types';
import playStoreIcon from '#/assets/avif/play_store.avif';
import AppStoreIcon from '#/assets/svg/apple.svg';

const AppInstallSection = () => {
  const { t } = useTranslation();
  const device = useDevice();
  const { modalRef, closeModal, isOpen, openModal } = useModal();
  const [storeType, setStoreType] = useState<StoreType | null>(null);

  const handleStoreButtonClick = (type: StoreType) => {
    trackPostHogEvent('app_install_clicked', { provider: type });
    if (device === 'pc') {
      setStoreType(type);
      openModal();
    } else {
      downloadApp();
    }
  };

  const handleCloseModal = () => {
    setStoreType(null);
    closeModal();
  };

  return (
    <>
      <Container
        ref={observeExposure('recommend_section_viewed', {
          section: 'install',
        })}
      >
        <ContentWrapper gap={20} direction="column" align="center">
          <Flex direction="column" gap={8} align="center">
            <Text
              as="h3"
              color="textPrimary"
              font={device === 'mobile' ? 't6Bold' : 't7Bold'}
            >
              {t('recommend.appInstall.title')}
            </Text>
            <Text
              as="p"
              color="textTertiary"
              font={device === 'mobile' ? 't3Regular' : 't5Regular'}
            >
              {t('recommend.appInstall.description')}
            </Text>
          </Flex>

          <ButtonWrapper gap={12} wrap="wrap">
            <StoreButton
              onClick={() => handleStoreButtonClick('appStore')}
              variant="appStore"
            >
              <AppStoreIcon width={24} height={24} fill={theme.colors.white} />
              App Store
            </StoreButton>
            <StoreButton
              onClick={() => handleStoreButtonClick('playStore')}
              variant="playStore"
            >
              <img
                src={playStoreIcon}
                alt="Google Play"
                width={24}
                height={24}
              />
              Google Play
            </StoreButton>
          </ButtonWrapper>
        </ContentWrapper>
      </Container>

      <QRCodeModal
        modalRef={modalRef}
        isOpen={isOpen}
        onClose={handleCloseModal}
        storeType={storeType}
      />
    </>
  );
};

export default AppInstallSection;

const Container = styled.section`
  width: 100%;
  max-width: 400px;
  padding: 22px;
  border: 1px solid ${({ theme }) => theme.colors.dividers};
  border-radius: 20px;
  box-shadow:
    0 10px 15px -3px rgb(0 0 0 / 10%),
    0 4px 6px -4px rgb(0 0 0 / 10%);

  display: flex;
  gap: 16px;
  flex-direction: column;

  background: rgb(255 255 255 / 80%);

  backdrop-filter: blur(10px);
`;

const ButtonWrapper = styled(Flex)`
  width: 100%;
  flex-wrap: wrap;
`;

const ContentWrapper = styled(Flex)`
  text-align: center;
`;

const StoreButton = styled.button<{
  variant: 'appStore' | 'playStore';
}>`
  min-width: 160px;
  padding: 14px 20px;
  border: ${({ variant, theme }) =>
    variant === 'playStore' ? `1px solid ${theme.colors.stroke}` : 'none'};
  border-radius: 12px;

  display: flex;
  gap: 8px;
  flex: 1;
  align-items: center;
  justify-content: center;

  background-color: ${({ variant, theme }) =>
    variant === 'appStore' ? theme.colors.black : theme.colors.white};
  color: ${({ variant, theme }) =>
    variant === 'appStore' ? theme.colors.white : theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t6SemiBold};

  transition: all 0.2s ease-in-out;

  &:hover {
    opacity: 0.8;
    transform: translateY(-2px);
  }

  &:active {
    transform: translateY(0);
  }
`;

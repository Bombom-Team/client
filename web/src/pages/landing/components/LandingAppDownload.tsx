import { theme } from '@bombom/shared';
import { Button, useModal, useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { observeExposure } from '@/libs/posthog/exposure';
import { trackPostHogEvent } from '@/libs/posthog/posthog';
import QRCodeModal from '@/pages/recommend/components/QRCodeModal/QRCodeModal';
import { downloadApp } from '@/utils/downloadApp';
import type { StoreType } from '@/pages/recommend/components/PromotionBanner/PromotionBanner.types';
import type { Device } from '@bombom/shared/ui-web';
import playStoreIcon from '#/assets/avif/play_store.avif';
import AppStoreIcon from '#/assets/svg/apple.svg';

const LandingAppDownload = () => {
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
        ref={observeExposure('landing_section_viewed', { section: 'install' })}
        device={device}
      >
        <ContentWrapper device={device}>
          <Title device={device}>{t('landing.appDownload.title')}</Title>
          <Description device={device}>
            {t('landing.appDownload.descriptionLine1')}
            <br />
            {t('landing.appDownload.descriptionLine2')}
          </Description>
          <ButtonGroup device={device}>
            <AppStoreButton
              onClick={() => handleStoreButtonClick('appStore')}
              device={device}
            >
              <AppStoreIcon width={32} fill={theme.colors.icons} />
              {t('landing.appDownload.appStore')}
            </AppStoreButton>
            <GooglePlayStoreButton
              onClick={() => handleStoreButtonClick('playStore')}
              variant="outlined"
              device={device}
            >
              <img
                src={playStoreIcon}
                alt="Google Play"
                width={32}
                height={32}
              />
              {t('landing.appDownload.googlePlay')}
            </GooglePlayStoreButton>
          </ButtonGroup>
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

export default LandingAppDownload;

const Container = styled.section<{ device: Device }>`
  width: 100%;
  padding: ${({ device }) => (device === 'mobile' ? '60px 0' : '100px 0')};

  display: flex;
  justify-content: center;
`;

const ContentWrapper = styled.div<{ device: Device }>`
  width: 100%;
  max-width: ${({ device }) => (device === 'mobile' ? '400px' : '800px')};

  display: flex;
  gap: ${({ device }) => (device === 'mobile' ? '20px' : '28px')};
  flex-direction: column;
  align-items: center;

  text-align: center;
`;

const Title = styled.h2<{ device: Device }>`
  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ device, theme }) =>
    device === 'mobile' ? theme.fonts.t11Bold : theme.fonts.t13Bold};
`;

const Description = styled.p<{ device: Device }>`
  color: ${({ theme }) => theme.colors.textTertiary};
  font: ${({ device, theme }) =>
    device === 'mobile' ? theme.fonts.t3Regular : theme.fonts.t7Regular};
`;

const ButtonGroup = styled.div<{ device: Device }>`
  display: flex;
  gap: ${({ device }) => (device === 'mobile' ? '12px' : '16px')};
  flex-direction: ${({ device }) => (device === 'mobile' ? 'column' : 'row')};
  align-items: center;
  justify-content: center;
`;

const StoreButton = styled(Button)<{ device: Device }>`
  width: ${({ device }) => (device === 'mobile' ? '100%' : 'fit-content')};

  font: ${({ theme }) => theme.fonts.t6Bold};

  box-sizing: border-box;

  transition: opacity 0.5s ease;

  &:hover {
    opacity: 0.8;
  }
`;

const AppStoreButton = styled(StoreButton)`
  padding: ${({ device }) => (device === 'mobile' ? '16px 28px' : '18px 32px')};

  background-color: ${({ theme }) => theme.colors.black};
  color: ${({ theme }) => theme.colors.white};

  &:hover {
    background-color: ${({ theme }) => theme.colors.black};
  }
`;

const GooglePlayStoreButton = styled(StoreButton)`
  padding: ${({ device }) => (device === 'mobile' ? '14px 22px' : '16px 26px')};
  border: 2px solid ${({ theme }) => theme.colors.primaryBomBom};

  color: ${({ theme }) => theme.colors.primaryBomBom};
`;

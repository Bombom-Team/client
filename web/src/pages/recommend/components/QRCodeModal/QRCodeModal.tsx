import { Flex, Modal } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useTranslation } from 'react-i18next';
import { observeExposure } from '@/libs/posthog/exposure';
import type { StoreType } from '../PromotionBanner/PromotionBanner.types';
import appStoreQRCodeIcon from '#/assets/avif/app_store_qr_code.avif';
import playStoreQRCodeIcon from '#/assets/avif/play_store_qr_code.avif';

interface QRCodeModalProps {
  modalRef: (node: HTMLDivElement) => void;
  isOpen: boolean;
  onClose: () => void;
  storeType: StoreType | null;
}

const QRCodeModal = ({
  modalRef,
  isOpen,
  onClose,
  storeType,
}: QRCodeModalProps) => {
  const { t } = useTranslation();
  const getStoreInfo = () => {
    if (storeType === 'appStore') {
      return {
        title: t('recommend.qr.appStoreTitle'),
        src: appStoreQRCodeIcon,
        alt: '',
      };
    }
    return {
      title: t('recommend.qr.playStoreTitle'),
      src: playStoreQRCodeIcon,
      alt: '',
    };
  };

  const storeInfo = getStoreInfo();

  return (
    <Modal
      trackingName="store_qr"
      modalRef={modalRef}
      isOpen={isOpen && storeType !== null}
      closeModal={onClose}
    >
      <Container
        ref={observeExposure('store_qr_viewed', {
          provider: storeType ?? undefined,
        })}
      >
        {storeType === 'all' ? (
          <>
            <QRCodesWrapper>
              <Flex direction="column" gap={16} align="center">
                <QRModalTitle>App Store</QRModalTitle>
                <QRCodeWrapper>
                  <img
                    src={appStoreQRCodeIcon}
                    width={200}
                    height={200}
                    alt="App Store QR Code"
                  />
                </QRCodeWrapper>
              </Flex>

              <Flex direction="column" gap={16} align="center">
                <QRModalTitle>Google Play</QRModalTitle>
                <QRCodeWrapper>
                  <img
                    src={playStoreQRCodeIcon}
                    width={200}
                    height={200}
                    alt="Google Play QR Code"
                  />
                </QRCodeWrapper>
              </Flex>
            </QRCodesWrapper>
            <QRModalDescription>
              {t('recommend.qr.description')}
            </QRModalDescription>
          </>
        ) : (
          <>
            <QRModalTitle>{storeInfo.title}</QRModalTitle>
            <QRCodeWrapper>
              <img
                src={storeInfo.src}
                width={256}
                height={256}
                alt={storeInfo.alt}
              />
            </QRCodeWrapper>
            <QRModalDescription>
              {t('recommend.qr.description')}
            </QRModalDescription>
          </>
        )}
      </Container>
    </Modal>
  );
};

export default QRCodeModal;

const Container = styled.div`
  padding: 24px 0 0;

  display: flex;
  gap: 24px;
  flex-direction: column;
  align-items: center;
`;

const QRCodesWrapper = styled.div`
  display: flex;
  gap: 32px;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: center;
`;

const QRModalTitle = styled.h2`
  color: ${({ theme }) => theme.colors.black};
  font: ${({ theme }) => theme.fonts.t10Bold};
`;

const QRCodeWrapper = styled.div`
  padding: 16px;
  border: 1px solid ${({ theme }) => theme.colors.stroke};
  border-radius: 8px;

  display: flex;
  align-items: center;
  justify-content: center;

  background-color: ${({ theme }) => theme.colors.white};
`;

const QRModalDescription = styled.p`
  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t5Regular};
`;

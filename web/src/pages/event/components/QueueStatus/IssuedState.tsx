import {
  Button,
  Flex,
  Modal,
  useModal,
  Text,
  useDevice,
} from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useQuery } from '@tanstack/react-query';
import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { formatEventIssuedAt } from '../../utils/date';
import CloseWarningModal from '../CloseWarningModal';
import { queries } from '@/apis/queries';
import { useSaveElementAsImage } from '@/hooks/useSaveElementAsImage';
import { useLocale } from '@/libs/i18n/useLocale';
import { trackPostHogEvent } from '@/libs/posthog/posthog';

interface IssuedStateProps {
  onClose: () => void;
}

const COUPON_IMAGE_BASE_URL = 'https://www.bombom.news/';

const IssuedState = ({ onClose }: IssuedStateProps) => {
  const { t } = useTranslation();
  const locale = useLocale();
  const device = useDevice();
  const { elementRef: couponRef, saveAsImage } =
    useSaveElementAsImage('coupon');
  const {
    modalRef,
    openModal: openWarningModal,
    closeModal: closeWarningModal,
    isOpen,
  } = useModal({
    closeOnBackdropClick: false,
  });

  const { data: coupons } = useQuery(queries.myCoupons());

  const handleDownload = useCallback(() => {
    trackPostHogEvent('coupon_download_requested', {});
    return saveAsImage(t('event.queue.issued.fileName'));
  }, [saveAsImage, t]);

  if (!coupons || coupons.length === 0) return null;

  return (
    <>
      <Flex direction="column" gap={16} align="center">
        <CompletedMessage>{t('event.queue.issued.message')}</CompletedMessage>
        <CouponContainer ref={couponRef}>
          <Flex
            direction={device === 'mobile' ? 'column' : 'row'}
            gap={8}
            align="center"
            justify="center"
          >
            {coupons.map((coupon) => {
              return (
                <Flex
                  key={coupon.couponName}
                  direction="column"
                  gap={8}
                  align="center"
                  justify="center"
                >
                  <img
                    src={`${COUPON_IMAGE_BASE_URL}${coupon.imageUrl}`}
                    alt={t('event.queue.issued.couponAlt')}
                    width="90%"
                    height="auto"
                  />
                  <Text font={device === 'mobile' ? 't5Regular' : 't6Regular'}>
                    {t('event.queue.issued.issuedAt', {
                      date: formatEventIssuedAt(
                        new Date(coupon.issuedAt),
                        locale,
                      ),
                    })}
                  </Text>
                </Flex>
              );
            })}
          </Flex>
        </CouponContainer>
        <Flex
          direction={device === 'mobile' ? 'column' : 'row'}
          align="center"
          justify="center"
          gap={device === 'mobile' ? 8 : 16}
        >
          <DownloadButton variant="outlined" onClick={handleDownload}>
            {t('event.queue.issued.save')}
          </DownloadButton>
          <CloseButton onClick={openWarningModal}>
            {t('event.close')}
          </CloseButton>
        </Flex>
      </Flex>
      <Modal
        trackingName="coupon_close"
        modalRef={modalRef}
        closeModal={closeWarningModal}
        isOpen={isOpen}
        showCloseButton={false}
      >
        <CloseWarningModal onDownload={handleDownload} onClose={onClose} />
      </Modal>
    </>
  );
};

export default IssuedState;

const CompletedMessage = styled.p`
  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t7Bold};
  text-align: center;
`;

const CouponContainer = styled.div`
  width: 100%;
`;

const DownloadButton = styled(Button)`
  width: 100%;
  min-width: 180px;
  border: ${({ theme }) => `2px solid ${theme.colors.black}`};

  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t6Regular};
`;

const CloseButton = styled(Button)`
  width: 100%;
  min-width: 180px;

  font: ${({ theme }) => theme.fonts.t6Regular};
`;

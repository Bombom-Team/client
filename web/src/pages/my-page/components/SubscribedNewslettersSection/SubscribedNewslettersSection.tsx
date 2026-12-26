import { Modal, useModal } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useQuery } from '@tanstack/react-query';
import { useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';
import MaeilMailSubscriptionCard from './MaeilMailSubscriptionCard';
import MySubscriptionCard from './MySubscriptionCard';
import NewsletterUnsubscribeModal from './NewsletterUnsubscribeModal';
import { useUnsubscribe } from '../../hooks/useUnsubscribe';
import { queries } from '@/apis/queries';
import { useLocale } from '@/libs/i18n/useLocale';
import { observeExposure } from '@/libs/posthog/exposure';
import { trackPostHogEvent } from '@/libs/posthog/posthog';
import { useTrackedView } from '@/libs/posthog/useTrackedView';
import { scaleByAppFontScale } from '@/libs/webview/appFontScale';
import type { Device } from '@bombom/shared/ui-web';
import InfoIcon from '#/assets/svg/info-circle.svg';

const NATIVE_NEWSLETTER_SOURCE = 'MAEIL_MAIL' as const;

interface SubscribedNewslettersSectionProps {
  device: Device;
}

const SubscribedNewslettersSection = ({
  device,
}: SubscribedNewslettersSectionProps) => {
  const { t } = useTranslation();
  const countRef = useRef(0);
  const [actionType, setActionType] = useState<'UNSUBSCRIBE' | 'REMOVE'>(
    'UNSUBSCRIBE',
  );

  const language = useLocale();
  const { data: newsletters = [], isSuccess: loaded } = useQuery({
    ...queries.mySubscriptions.list({ language }),
    refetchInterval: () => {
      if (countRef.current >= 60) return false;
      countRef.current += 1;
      return 5 * 1000;
    },
  });

  const { selectedSubscriptionId, selectNewsletter, confirmUnsubscribe } =
    useUnsubscribe();
  const { modalRef, openModal, closeModal, isOpen } = useModal({
    onClose: () => {
      selectNewsletter(null);
    },
  });

  useTrackedView(
    'subscription_list_viewed',
    { count: newsletters.length },
    loaded,
  );

  const getNewsletterId = (subscriptionId: number | null) =>
    newsletters.find(
      (newsletter) => newsletter.subscriptionId === subscriptionId,
    )?.newsletterId;

  const handleUnsubscribeRequest = (subscriptionId: number) => {
    trackPostHogEvent('newsletter_unsubscribe_started', {
      newsletter_id: getNewsletterId(subscriptionId),
    });
    setActionType('UNSUBSCRIBE');
    selectNewsletter(subscriptionId);
    openModal();
  };

  const handleRemoveRequest = (newsletterId: number) => {
    setActionType('REMOVE');
    selectNewsletter(newsletterId);
    openModal();
  };

  const confirmUnsubscribeNewsletter = () => {
    confirmUnsubscribe({
      newsletterId: getNewsletterId(selectedSubscriptionId),
      isRemoval: actionType === 'REMOVE',
    });
    closeModal();
  };

  return (
    <>
      <Container
        ref={observeExposure('my_page_section_viewed', {
          section: 'subscriptions',
        })}
        isPC={device === 'pc'}
      >
        <Title>{t('my.tabs.newsletters')}</Title>
        <ContentWrapper>
          <NoticeBox as="aside" aria-label={t('my.subscriptions.noticeLabel')}>
            <NoticeIcon aria-hidden="true" />
            <NoticeText>{t('my.subscriptions.notice')}</NoticeText>
          </NoticeBox>

          {newsletters.length > 0 ? (
            <NewsletterGrid device={device}>
              {newsletters.map((newsletter) =>
                newsletter.newsletterSource === NATIVE_NEWSLETTER_SOURCE ? (
                  <MaeilMailSubscriptionCard
                    key={newsletter.newsletterId}
                    newsletter={newsletter}
                  />
                ) : (
                  <MySubscriptionCard
                    key={newsletter.newsletterId}
                    newsletter={newsletter}
                    onUnsubscribeRequest={handleUnsubscribeRequest}
                    onRemoveRequest={handleRemoveRequest}
                  />
                ),
              )}
            </NewsletterGrid>
          ) : (
            <EmptyMessage>{t('my.subscriptions.empty')}</EmptyMessage>
          )}
        </ContentWrapper>
      </Container>
      {createPortal(
        <Modal
          trackingName="unsubscribe"
          modalRef={modalRef}
          closeModal={closeModal}
          isOpen={isOpen}
          showCloseButton={false}
        >
          <NewsletterUnsubscribeModal
            onUnsubscribe={confirmUnsubscribeNewsletter}
            onClose={closeModal}
            type={actionType}
          />
        </Modal>,

        document.body,
      )}
    </>
  );
};

export default SubscribedNewslettersSection;

// 모바일은 마이페이지에서 들어가는 화면들과 제목 아래 간격(20px)을 맞춘다
const Container = styled.div<{ isPC: boolean }>`
  display: flex;
  gap: ${({ isPC }) => (isPC ? 16 : 20)}px;
  flex-direction: column;
`;

const ContentWrapper = styled.div`
  display: flex;
  gap: 16px;
  flex-direction: column;
`;

const Title = styled.h2`
  margin: 0;

  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t9Bold};
`;

const NoticeBox = styled.div`
  width: 100%;
  padding: 12px 16px;
  border-left: 4px solid ${({ theme }) => theme.colors.primaryBomBom};
  border-radius: 8px;

  display: flex;
  gap: 8px;
  align-items: flex-start;

  background-color: ${({ theme }) => theme.colors.primaryInfo};

  box-sizing: border-box;
`;

/* 앱에서 글자가 커지면 안내 아이콘도 같은 비율로 키운다. */
const NoticeIcon = styled(InfoIcon)`
  width: ${scaleByAppFontScale(20)};
  height: ${scaleByAppFontScale(20)};

  flex-shrink: 0;

  fill: ${({ theme }) => theme.colors.primaryBomBom};
`;

const NoticeText = styled.p`
  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t5Regular};
`;

const NewsletterGrid = styled.div<{ device: Device }>`
  display: grid;
  gap: 16px;

  grid-template-columns: ${({ device }) =>
    device === 'mobile' ? '1fr' : 'repeat(auto-fill, minmax(300px, 1fr))'};
`;

const EmptyMessage = styled.p`
  color: ${({ theme }) => theme.colors.textTertiary};
  font: ${({ theme }) => theme.fonts.t5Regular};
  text-align: center;
`;

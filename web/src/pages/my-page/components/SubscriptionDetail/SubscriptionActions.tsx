import { Modal, useModal } from '@bombom/shared/ui-web';
import { useState } from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';
import NewsletterUnsubscribeModal from './NewsletterUnsubscribeModal';
import SubscriptionActionList from './SubscriptionActionList';
import { useUnsubscribe } from '../../hooks/useUnsubscribe';
import { trackPostHogEvent } from '@/libs/posthog/posthog';
import { openExternalLink } from '@/utils/externalLink';
import type { SubscribedNewsletterResponse } from '@/apis/members/members.api';

interface SubscriptionActionsProps {
  subscription: SubscribedNewsletterResponse;
}

const SubscriptionActions = ({ subscription }: SubscriptionActionsProps) => {
  const { t } = useTranslation();
  const { subscriptionId, newsletterId, status, unsubscribeUrl } = subscription;
  const [actionType, setActionType] = useState<
    'UNSUBSCRIBE' | 'MANUAL' | 'REMOVE'
  >('UNSUBSCRIBE');

  const { selectNewsletter, confirmUnsubscribe } = useUnsubscribe();
  const { modalRef, openModal, closeModal, isOpen } = useModal({
    onClose: () => {
      selectNewsletter(null);
    },
  });

  const openUnsubscribeModal = (type: 'UNSUBSCRIBE' | 'MANUAL') => {
    if (type === 'UNSUBSCRIBE') {
      trackPostHogEvent('newsletter_unsubscribe_started', {
        newsletter_id: newsletterId,
      });
    }
    setActionType(type);
    selectNewsletter(subscriptionId);
    openModal();
  };

  // 봄봄이 대신 취소하지 못한 뉴스레터는 발행처 페이지로 안내한 뒤 목록 제거 확인으로 넘어간다
  const openUnsubscribePage = () => {
    if (unsubscribeUrl) {
      trackPostHogEvent('unsubscribe_external_clicked', {
        newsletter_id: newsletterId,
      });
      openExternalLink(unsubscribeUrl);
    }
    setActionType('REMOVE');
  };

  const handleModalConfirm = () => {
    if (actionType === 'MANUAL') {
      openUnsubscribePage();
      return;
    }
    confirmUnsubscribe({ newsletterId, isRemoval: actionType === 'REMOVE' });
    closeModal();
  };

  const renderActionList = () => {
    if (status === 'UNSUBSCRIBE_FAILED')
      return (
        <SubscriptionActionList
          notice={t('my.subscriptions.manualRequired')}
          actions={[
            {
              label: t('my.subscriptions.unsubscribeManually'),
              isAttention: true,
              onClick: () => openUnsubscribeModal('MANUAL'),
            },
          ]}
        />
      );
    if (status === 'UNSUBSCRIBING')
      return (
        <SubscriptionActionList
          notice={t('my.subscriptions.detail.unsubscribing')}
        />
      );
    // 취소 링크가 없는 뉴스레터는 봄봄에서 취소할 수 없어, 메일에서 직접 수신 거부하도록 안내한다
    if (!unsubscribeUrl)
      return (
        <SubscriptionActionList
          notice={t('my.subscriptions.detail.unsupported')}
        />
      );
    return (
      <SubscriptionActionList
        actions={[
          {
            label: t('my.subscriptions.unsubscribe'),
            onClick: () => openUnsubscribeModal('UNSUBSCRIBE'),
          },
        ]}
      />
    );
  };

  return (
    <>
      {renderActionList()}
      {createPortal(
        <Modal
          trackingName="unsubscribe"
          modalRef={modalRef}
          closeModal={closeModal}
          isOpen={isOpen}
          showCloseButton={false}
        >
          <NewsletterUnsubscribeModal
            type={actionType}
            onConfirm={handleModalConfirm}
            onAlreadyDone={() => setActionType('REMOVE')}
            onClose={closeModal}
          />
        </Modal>,
        document.body,
      )}
    </>
  );
};

export default SubscriptionActions;

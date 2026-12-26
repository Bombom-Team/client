import { Modal, useModal } from '@bombom/shared/ui-web';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import MaeilMailEditModal from './MaeilMailEditModal';
import NewsletterUnsubscribeModal from './NewsletterUnsubscribeModal';
import SubscriptionActionList from './SubscriptionActionList';
import { useUnsubscribeMaeilMailSubscriptionMutations } from '../../hooks/useUnsubscribeMaeilMailSubscriptionMutations';
import { useUpdateMaeilMailSubscriptionMutations } from '../../hooks/useUpdateMaeilMailSubscriptionMutations';
import { queries } from '@/apis/queries';
import { trackPostHogEvent } from '@/libs/posthog/posthog';
import type { Track } from '../../types/subscribeNewsletters';

const MaeilMailSubscriptionActions = () => {
  const { t } = useTranslation();
  const { data: subscription } = useQuery(
    queries.nativeMaeilMailSubscription(),
  );
  const { mutate: updateSubscription, isPending: isUpdatePending } =
    useUpdateMaeilMailSubscriptionMutations();
  const { mutate: removeSubscription } =
    useUnsubscribeMaeilMailSubscriptionMutations();

  const {
    modalRef: editModalRef,
    openModal: openEditModal,
    closeModal: closeEditModal,
    isOpen: isEditOpen,
  } = useModal();

  const {
    modalRef: cancelModalRef,
    openModal: openCancelModal,
    closeModal: closeCancelModal,
    isOpen: isCancelOpen,
  } = useModal();

  const updateSubscriptionTracks = (tracks: Track[]) => {
    updateSubscription({ tracks });
    closeEditModal();
  };

  return (
    <>
      <SubscriptionActionList
        actions={[
          {
            label: t('my.maeilMail.editTitle'),
            onClick: () => {
              trackPostHogEvent('maeil_mail_setting_opened', {});
              openEditModal();
            },
          },
          {
            label: t('my.subscriptions.unsubscribe'),
            onClick: openCancelModal,
          },
        ]}
      />

      <Modal
        trackingName="maeil_mail_setting"
        modalRef={editModalRef}
        closeModal={closeEditModal}
        isOpen={isEditOpen}
        showCloseButton={false}
      >
        <MaeilMailEditModal
          initialTracks={subscription?.tracks ?? []}
          isPending={isUpdatePending}
          onSave={updateSubscriptionTracks}
          onClose={closeEditModal}
        />
      </Modal>

      <Modal
        trackingName="unsubscribe"
        modalRef={cancelModalRef}
        closeModal={closeCancelModal}
        isOpen={isCancelOpen}
        showCloseButton={false}
      >
        <NewsletterUnsubscribeModal
          type="UNSUBSCRIBE"
          onConfirm={() => {
            removeSubscription();
            closeCancelModal();
          }}
          onClose={closeCancelModal}
        />
      </Modal>
    </>
  );
};

export default MaeilMailSubscriptionActions;

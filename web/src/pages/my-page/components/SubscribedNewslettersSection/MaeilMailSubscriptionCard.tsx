import { Modal, useModal } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useQuery } from '@tanstack/react-query';
import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import MaeilMailEditModal from './MaeilMailEditModal';
import NewsletterUnsubscribeModal from './NewsletterUnsubscribeModal';
import SubscriptionListItem from './SubscriptionListItem';
import SubscriptionRowButton from './SubscriptionRowButton';
import SubscriptionSheet from './SubscriptionSheet';
import SubscriptionStats from './SubscriptionStats';
import { useUnsubscribeMaeilMailSubscriptionMutations } from '../../hooks/useUnsubscribeMaeilMailSubscriptionMutations';
import { useUpdateMaeilMailSubscriptionMutations } from '../../hooks/useUpdateMaeilMailSubscriptionMutations';
import { queries } from '@/apis/queries';
import { trackPostHogEvent } from '@/libs/posthog/posthog';
import type { Track } from '../../types/subscribeNewsletters';
import type { SubscribedNewsletterResponse } from '@/apis/members/members.api';

interface MaeilMailSubscriptionCardProps {
  newsletter: SubscribedNewsletterResponse;
  articleCount: number;
  highlightCount: number;
}

const MaeilMailSubscriptionCard = ({
  newsletter,
  articleCount,
  highlightCount,
}: MaeilMailSubscriptionCardProps) => {
  const { t } = useTranslation();
  const sheetTitleId = useId();
  const { data: subscription } = useQuery(
    queries.nativeMaeilMailSubscription(),
  );
  const { mutate: updateSubscription, isPending: isUpdatePending } =
    useUpdateMaeilMailSubscriptionMutations();
  const { mutate: removeSubscription, isPending: isRemovePending } =
    useUnsubscribeMaeilMailSubscriptionMutations();

  const {
    modalRef: sheetRef,
    openModal: openSheet,
    closeModal: closeSheet,
    isOpen: isSheetOpen,
  } = useModal();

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

  const trackLabels = subscription?.tracks
    .map((track) => t(`my.maeilMail.tracks.${track}`))
    .join(', ');

  const handleEditClick = () => {
    trackPostHogEvent('maeil_mail_setting_opened', {});
    openEditModal();
  };

  const updateSubscriptionTracks = (tracks: Track[]) => {
    updateSubscription({ tracks });
    closeEditModal();
  };

  return (
    <>
      <SubscriptionListItem
        imageUrl={newsletter.imageUrl}
        name={newsletter.name}
        subtitle={trackLabels}
        meta={
          <SubscriptionStats
            articleCount={articleCount}
            highlightCount={highlightCount}
          />
        }
        trailing={
          <ButtonWrapper>
            <SubscriptionRowButton
              label={t('my.maeilMail.edit')}
              newsletterName={newsletter.name}
              onClick={handleEditClick}
            />
            <SubscriptionRowButton
              label={t('my.subscriptions.unsubscribe')}
              newsletterName={newsletter.name}
              disabled={isRemovePending}
              onClick={openCancelModal}
            />
          </ButtonWrapper>
        }
        onClick={openSheet}
      />

      <Modal
        trackingName="subscription_manage"
        modalRef={sheetRef}
        closeModal={closeSheet}
        isOpen={isSheetOpen}
        position="bottom"
        showCloseButton={false}
        aria-labelledby={sheetTitleId}
      >
        <SubscriptionSheet
          titleId={sheetTitleId}
          newsletterId={newsletter.newsletterId}
          imageUrl={newsletter.imageUrl}
          name={newsletter.name}
          description={newsletter.description}
          actions={[
            {
              label: t('my.maeilMail.editTitle'),
              onClick: () => {
                closeSheet();
                handleEditClick();
              },
            },
            {
              label: t('my.subscriptions.unsubscribe'),
              disabled: isRemovePending,
              onClick: () => {
                closeSheet();
                openCancelModal();
              },
            },
          ]}
          onClose={closeSheet}
        />
      </Modal>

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

export default MaeilMailSubscriptionCard;

const ButtonWrapper = styled.div`
  display: flex;
  gap: 8px;
  flex-shrink: 0;
`;

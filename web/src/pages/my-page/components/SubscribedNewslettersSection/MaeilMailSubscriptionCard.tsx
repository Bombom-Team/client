import { Modal, useModal } from '@bombom/shared/ui-web';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import MaeilMailActionModal from './MaeilMailActionModal';
import MaeilMailEditModal from './MaeilMailEditModal';
import NewsletterUnsubscribeModal from './NewsletterUnsubscribeModal';
import SubscriptionListItem from './SubscriptionListItem';
import SubscriptionMoreButton from './SubscriptionMoreButton';
import SubscriptionStats from './SubscriptionStats';
import { useUnsubscribeMaeilMailSubscriptionMutations } from '../../hooks/useUnsubscribeMaeilMailSubscriptionMutations';
import { useUpdateMaeilMailSubscriptionMutations } from '../../hooks/useUpdateMaeilMailSubscriptionMutations';
import { queries } from '@/apis/queries';
import { trackPostHogEvent } from '@/libs/posthog/posthog';
import { openExternalLink } from '@/utils/externalLink';
import type { Track } from '../../types/subscribeNewsletters';
import type { SubscribedNewsletterResponse } from '@/apis/members/members.api';

// 매일메일은 봄봄 안에 상세 화면이 없어 매일메일 사이트로 연결한다
const MAEIL_MAIL_URL = 'https://maeilmail.bombom.news';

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
  const { data: subscription } = useQuery(
    queries.nativeMaeilMailSubscription(),
  );
  const { mutate: updateSubscription, isPending: isUpdatePending } =
    useUpdateMaeilMailSubscriptionMutations();
  const { mutate: removeSubscription } =
    useUnsubscribeMaeilMailSubscriptionMutations();

  const {
    modalRef: actionModalRef,
    openModal: openActionModal,
    closeModal: closeActionModal,
    isOpen: isActionOpen,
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

  const updateSubscriptionTracks = (tracks: Track[]) => {
    updateSubscription({ tracks });
    closeEditModal();
  };

  return (
    <>
      <SubscriptionListItem
        newsletterId={newsletter.newsletterId}
        imageUrl={newsletter.imageUrl}
        name={newsletter.name}
        subtitle={trackLabels}
        meta={
          <SubscriptionStats
            articleCount={articleCount}
            highlightCount={highlightCount}
          />
        }
        action={
          <SubscriptionMoreButton
            label={t('my.subscriptions.manage', { name: newsletter.name })}
            onClick={openActionModal}
          />
        }
        onExternalOpen={() => openExternalLink(MAEIL_MAIL_URL)}
      />

      <Modal
        trackingName="maeil_mail_action"
        modalRef={actionModalRef}
        closeModal={closeActionModal}
        isOpen={isActionOpen}
        showCloseButton={false}
      >
        <MaeilMailActionModal
          name={newsletter.name}
          onEdit={() => {
            closeActionModal();
            trackPostHogEvent('maeil_mail_setting_opened', {});
            openEditModal();
          }}
          onUnsubscribe={() => {
            closeActionModal();
            openCancelModal();
          }}
          onClose={closeActionModal}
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

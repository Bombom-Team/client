import { Modal, useModal } from '@bombom/shared/ui-web';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import MaeilMailEditModal from './MaeilMailEditModal';
import NewsletterUnsubscribeModal from './NewsletterUnsubscribeModal';
import SubscriptionListItem from './SubscriptionListItem';
import SubscriptionSheet from './SubscriptionSheet';
import SubscriptionStats from './SubscriptionStats';
import SubscriptionTrailingLabel from './SubscriptionTrailingLabel';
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
          <SubscriptionTrailingLabel>
            {t('my.subscriptions.manage')}
          </SubscriptionTrailingLabel>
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
      >
        <SubscriptionSheet
          newsletterId={newsletter.newsletterId}
          imageUrl={newsletter.imageUrl}
          name={newsletter.name}
          description={newsletter.description}
          articleCount={articleCount}
          highlightCount={highlightCount}
          actions={[
            {
              label: t('my.maeilMail.editTitle'),
              onClick: () => {
                closeSheet();
                trackPostHogEvent('maeil_mail_setting_opened', {});
                openEditModal();
              },
            },
            {
              label: t('my.subscriptions.unsubscribe'),
              onClick: () => {
                closeSheet();
                openCancelModal();
              },
            },
          ]}
          onExternalOpen={() => openExternalLink(MAEIL_MAIL_URL)}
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

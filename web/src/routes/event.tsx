import { Modal, useModal } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { createFileRoute, redirect } from '@tanstack/react-router';
import { t } from 'i18next';
import EventFooter from '@/pages/event/components/EventFooter';
import EventGuide from '@/pages/event/components/EventGuide';
import EventHero from '@/pages/event/components/EventHero';
import EventLoadingModal from '@/pages/event/components/EventLoadingModal';
import EventModal from '@/pages/event/components/EventModal';
import EventPrize from '@/pages/event/components/EventPrize';
import EventShareGuide from '@/pages/event/components/EventShareGuide';
import NoticeModal from '@/pages/event/components/NoticeModal';
import { COUPON_NAME } from '@/pages/event/constants/constants';
import { useQueueEntry } from '@/pages/event/hooks/useQueueEntry';
import LandingHeader from '@/pages/landing/components/LandingHeader';
import type { CouponName, QueueEntry } from '@/apis/event/event.api';

export const Route = createFileRoute('/event')({
  validateSearch: (search): { coupon?: CouponName } => ({
    coupon: search.coupon as CouponName,
  }),
  head: () => ({
    meta: [
      {
        title: t('meta.title.event'),
      },
    ],
  }),
  component: EventPage,

  beforeLoad: () => {
    throw redirect({ to: '/' });
  },
});

function EventPage() {
  const { coupon } = Route.useSearch();
  const { modalRef, openModal, closeModal, isOpen } = useModal({
    closeOnBackdropClick: false,
  });
  const {
    queueEntry,
    refetchQueueEntry,
    addQueueEntry,
    cancelQueueEntry,
    eventErrorStatus,
    resetEventStatus,
  } = useQueueEntry({
    couponName: coupon ?? COUPON_NAME,
  });

  const closeNoticeModal = () => {
    resetEventStatus();
    closeModal();
  };

  const applyEvent = () => {
    addQueueEntry();
    openModal();
  };

  const getModalContent = (queueEntry: QueueEntry | undefined) => {
    if (eventErrorStatus) {
      return (
        <NoticeModal
          noticeType={eventErrorStatus}
          closeModal={closeNoticeModal}
        />
      );
    }

    if (queueEntry) {
      return (
        <EventModal
          queueEntry={queueEntry}
          cancelQueueEntry={cancelQueueEntry}
          refetchQueueEntry={refetchQueueEntry}
          closeModal={closeModal}
        />
      );
    }

    return <EventLoadingModal closeModal={closeModal} />;
  };
  return (
    <Container>
      <LandingHeader />
      <EventHero onApply={applyEvent} />
      <EventPrize />
      <EventGuide />
      <EventShareGuide />
      <EventFooter />
      <Modal
        trackingName="event_queue"
        modalRef={modalRef}
        closeModal={eventErrorStatus ? closeNoticeModal : closeModal}
        isOpen={isOpen}
        showCloseButton={false}
      >
        {getModalContent(queueEntry)}
      </Modal>
    </Container>
  );
}

const Container = styled.main`
  width: 100%;
  min-height: 100dvh;
  max-width: 1280px;
  margin: 0 auto;

  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;

  word-break: keep-all;
`;

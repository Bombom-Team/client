import IssuedState from './IssuedState';
import ReadyState from './ReadyState';
import SoldOutState from './SoldOutState';
import UnregisteredState from './UnregisteredState';
import WaitingState from './WaitingState';
import { QUEUE_STATUS_TYPE } from '../../constants/constants';
import { useTrackedView } from '@/libs/posthog/useTrackedView';
import type { QueueEntry } from '@/apis/event/event.api';

interface QueueStatusProps {
  queueEntry: QueueEntry;
  refetchQueueEntry: () => void;
  onClose: () => void;
}

const QueueStatus = ({
  queueEntry,
  refetchQueueEntry,
  onClose,
}: QueueStatusProps) => {
  const state = (
    {
      WAITING: 'waiting',
      ACTIVE: 'ready',
      ISSUED: 'issued',
      NOT_IN_QUEUE: 'unregistered',
      SOLD_OUT: 'sold_out',
    } as const
  )[queueEntry.status];
  useTrackedView('event_queue_state_viewed', { state }, !!state);
  switch (queueEntry.status) {
    case QUEUE_STATUS_TYPE.unregistered:
      return <UnregisteredState />;

    case QUEUE_STATUS_TYPE.waiting:
      return <WaitingState queueEntry={queueEntry} />;

    case QUEUE_STATUS_TYPE.ready:
      return (
        <ReadyState
          queueEntry={queueEntry}
          refetchQueueEntry={refetchQueueEntry}
        />
      );

    case QUEUE_STATUS_TYPE.issued:
      return <IssuedState onClose={onClose} />;

    case QUEUE_STATUS_TYPE.soldOut:
      return <SoldOutState />;

    default:
      return null;
  }
};

export default QueueStatus;

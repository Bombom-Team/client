import styled from '@emotion/styled';
import { useInfiniteQuery } from '@tanstack/react-query';
import { useMemo, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import InquiryRoomListContent from './InquiryRoomListContent';
import { queries } from '@/apis/queries';
import { useIntersectionTrigger } from '@/hooks/useIntersectionTrigger';
import { useLoadMoreTracking } from '@/libs/posthog/useLoadMoreTracking';

const MobileInquiryRoomList = () => {
  const { t } = useTranslation();
  const loadMoreRef = useRef<HTMLDivElement>(null);
  const {
    data: roomPages,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery(queries.infiniteInquiryRooms());

  useLoadMoreTracking({
    listKey: 'rooms',
    pageCount: roomPages?.pages.length ?? 0,
    properties: { section: 'list' },
  });
  const rooms = useMemo(
    () => roomPages?.pages.flatMap((page) => page.content ?? []) ?? [],
    [roomPages],
  );

  useIntersectionTrigger({
    targetRef: loadMoreRef,
    enabled: Boolean(hasNextPage) && !isFetchingNextPage,
    onIntersect: fetchNextPage,
  });

  return (
    <>
      <InquiryRoomListContent rooms={rooms} />
      <LoadMoreTrigger ref={loadMoreRef} />
      {isFetchingNextPage && (
        <LoadingMessage>{t('support.inquiry.loading')}</LoadingMessage>
      )}
    </>
  );
};

export default MobileInquiryRoomList;

const LoadMoreTrigger = styled.div`
  width: 100%;
  height: 20px;
`;

const LoadingMessage = styled.div`
  padding: 20px;

  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t5Regular};
  text-align: center;
`;

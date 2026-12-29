import { useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useQuery } from '@tanstack/react-query';
import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { t } from 'i18next';
import { useEffect, useMemo } from 'react';
import { queries } from '@/apis/queries';
import RecapBanner from '@/components/RecapBanner/RecapBanner';
import RequireLogin from '@/hocs/RequireLogin';
import { trackPostHogEvent } from '@/libs/posthog/posthog';
import { observeToday } from '@/libs/posthog/today';
import { useTrackedView } from '@/libs/posthog/useTrackedView';
import {
  GUIDE_MAIL_STORAGE_KEY,
  getGuideMails,
} from '@/pages/guide-detail/constants/guideMail';
import StorageHeader from '@/pages/storage/components/StorageHeader/StorageHeader';
import { useDeleteArticlesMutation } from '@/pages/storage/hooks/useDeleteArticlesMutation';
import { useStorageArticleFreshness } from '@/pages/storage/hooks/useStorageArticleFreshness';
import ArticleCardList from '@/pages/today/components/ArticleCardList/ArticleCardList';
import ArticleCardListSkeleton from '@/pages/today/components/ArticleCardList/ArticleCardListSkeleton';
import StreakWeekBar from '@/pages/today/components/StreakWeekBar/StreakWeekBar';
import { formatDate } from '@/utils/date';
import { createStorage } from '@/utils/localStorage';
import type { LocalGuideMail } from '@/types/guide';

export const Route = createFileRoute('/_bombom/_main/today')({
  head: () => ({
    meta: [
      {
        name: 'robots',
        content: 'noindex, nofollow',
      },
      {
        title: t('meta.title.today'),
      },
    ],
  }),
  component: () => (
    <RequireLogin>
      <Index />
    </RequireLogin>
  ),
});

function Index() {
  const today = useMemo(() => new Date(), []);
  const todayDateStr = useMemo(() => formatDate(today, '-'), [today]);

  const { data: todayArticles, isLoading: isArticlesLoading } = useQuery(
    queries.articles({ date: todayDateStr, size: 50 }),
  );

  const { mutate: deleteArticles } = useDeleteArticlesMutation('today');
  // 새 글이 오면 탭 줄의 보관함 용량도 갱신한다
  useStorageArticleFreshness();

  const navigate = useNavigate();
  const handleSelectDelete = () => {
    trackPostHogEvent('storage_edit_mode_changed', { enabled: true });
    navigate({
      to: '/storage',
      search: {
        search: undefined,
        sort: undefined,
        newsletterId: undefined,
        page: undefined,
        unreadOnly: undefined,
      },
      state: (prev) => ({ ...prev, isSelectingArticles: true }),
    });
  };

  const guideMails = createStorage<LocalGuideMail>(
    GUIDE_MAIL_STORAGE_KEY,
  ).get();

  const guideMailReadMailIds = guideMails?.readMailIds ?? [];

  const guideArticles =
    guideMails?.createdAt && guideMails.createdAt === formatDate(new Date())
      ? getGuideMails()
      : [];

  const mergedArticles = [
    ...(todayArticles?.content?.map((article) => ({
      ...article,
      type: 'article' as const,
    })) ?? []),
    ...(guideArticles.map((guide) => ({
      ...guide,
      isRead: guideMailReadMailIds.includes(guide.articleId),
      isBookmarked: false,
      type: 'guide' as const,
    })) ?? []),
  ];

  const device = useDevice();
  const isEmpty = !isArticlesLoading && mergedArticles.length === 0;
  const unread = mergedArticles.filter((item) => !item.isRead);
  useTrackedView(
    'today_viewed',
    { count: mergedArticles.length, unread_count: unread.length },
    !!todayArticles,
  );
  useTrackedView('today_empty_viewed', {}, !!todayArticles && isEmpty);
  useEffect(() => {
    if (todayArticles) observeToday(mergedArticles);
  });

  return (
    <Container isPC={device === 'pc'}>
      <StorageHeader activeTab="today" onSelectDelete={handleSelectDelete} />

      <Content isPC={device === 'pc'}>
        <RecapBanner />
        <StreakWeekBar />

        <ListSection isEmpty={isEmpty}>
          {isArticlesLoading ? (
            <ArticleCardListSkeleton />
          ) : (
            <ArticleCardList
              articles={mergedArticles}
              onDeleteArticles={(articleIds) => deleteArticles(articleIds)}
            />
          )}
        </ListSection>
      </Content>
    </Container>
  );
}

const Container = styled.div<{ isPC: boolean }>`
  width: 100%;
  max-width: 1280px;

  display: flex;
  gap: ${({ isPC }) => (isPC ? '24px' : '16px')};
  flex: 1;
  flex-direction: column;
  align-items: flex-start;

  box-sizing: border-box;
`;

// 탭을 바꿔도 목록 위치가 움직이지 않도록 PC는 전체 탭의 목록과 같은 폭(1280 - 사이드바 320 - 간격 32)으로 왼쪽에 둔다.
const Content = styled.div<{ isPC: boolean }>`
  width: 100%;
  max-width: ${({ isPC }) => (isPC ? '928px' : 'none')};

  display: flex;
  gap: 24px;
  flex: 1;
  flex-direction: column;
`;

const ListSection = styled.div<{ isEmpty: boolean }>`
  width: 100%;

  display: flex;
  flex: 1;
  flex-direction: column;
  justify-content: ${({ isEmpty }) => (isEmpty ? 'center' : 'flex-start')};
`;

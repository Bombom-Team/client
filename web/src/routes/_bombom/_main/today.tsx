import { theme } from '@bombom/shared/theme';
import { useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useQuery } from '@tanstack/react-query';
import { createFileRoute } from '@tanstack/react-router';
import { t } from 'i18next';
import { useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { queries } from '@/apis/queries';
import RequireLogin from '@/hocs/RequireLogin';
import { observeToday } from '@/libs/posthog/today';
import { useTrackedView } from '@/libs/posthog/useTrackedView';
import {
  GUIDE_MAIL_STORAGE_KEY,
  getGuideMails,
} from '@/pages/guide-detail/constants/guideMail';
import { useDeleteArticlesMutation } from '@/pages/storage/hooks/useDeleteArticlesMutation';
import ArticleCardList from '@/pages/today/components/ArticleCardList/ArticleCardList';
import ArticleCardListSkeleton from '@/pages/today/components/ArticleCardList/ArticleCardListSkeleton';
import StreakWeekBar from '@/pages/today/components/StreakWeekBar/StreakWeekBar';
import { formatDate } from '@/utils/date';
import { createStorage } from '@/utils/localStorage';
import type { LocalGuideMail } from '@/types/guide';
import HomeIcon from '#/assets/svg/home.svg';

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
  const { t } = useTranslation();
  const today = useMemo(() => new Date(), []);
  const todayDateStr = useMemo(() => formatDate(today, '-'), [today]);

  const { data: todayArticles, isLoading: isArticlesLoading } = useQuery(
    queries.articles({ date: todayDateStr, size: 50 }),
  );

  const { mutate: deleteArticles } = useDeleteArticlesMutation('today');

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
      {device !== 'mobile' && (
        <>
          <TitleWrapper>
            <TitleIconBox>
              <HomeIcon width={20} height={20} color={theme.colors.white} />
            </TitleIconBox>
            <Title>{t('today.title')}</Title>
          </TitleWrapper>
        </>
      )}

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
    </Container>
  );
}

// PC는 보관함 목록과 같은 폭(1280 - 사이드바 320 - 간격 32)으로 가운데에 둔다.
const Container = styled.div<{ isPC: boolean }>`
  width: 100%;
  max-width: ${({ isPC }) => (isPC ? '928px' : '1280px')};
  margin: 0 auto;

  display: flex;
  gap: 24px;
  flex: 1;
  flex-direction: column;
  align-items: flex-start;

  box-sizing: border-box;
`;

const ListSection = styled.div<{ isEmpty: boolean }>`
  width: 100%;

  display: flex;
  flex: 1;
  flex-direction: column;
  justify-content: ${({ isEmpty }) => (isEmpty ? 'center' : 'flex-start')};
`;

const TitleWrapper = styled.div`
  display: flex;
  gap: 8px;
  align-items: center;
  justify-content: center;
`;

const TitleIconBox = styled.div`
  width: 28px;
  height: 28px;
  border-radius: 50%;

  display: flex;
  gap: 8px;
  align-items: center;
  justify-content: center;

  background-color: ${({ theme }) => theme.colors.primaryBomBom};
`;

const Title = styled.h1`
  font: ${({ theme }) => theme.fonts.t11Bold};
`;

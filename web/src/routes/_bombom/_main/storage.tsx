import { theme } from '@bombom/shared/theme';
import { useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useQuery } from '@tanstack/react-query';
import { createFileRoute, useSearch } from '@tanstack/react-router';
import { t } from 'i18next';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { queries } from '@/apis/queries';
import AnnounceBar from '@/components/AnnounceBar/AnnounceBar';
import RequireLogin from '@/hocs/RequireLogin';
import { trackPostHogEvent } from '@/libs/posthog/posthog';
import { useTrackedView } from '@/libs/posthog/useTrackedView';
import MobileStorageContent from '@/pages/storage/components/MobileStorageContent/MobileStorageContent';
import NewsLetterFilter from '@/pages/storage/components/NewsletterFilter/NewsletterFilter';
import NewsletterFilterSkeleton from '@/pages/storage/components/NewsletterFilter/NewsletterFilterSkeleton';
import PCStorageContent from '@/pages/storage/components/PCStorageContent/PCStorageContent';
import QuickMenu from '@/pages/storage/components/QuickMenu/QuickMenu';
import { useDeleteArticlesMutation } from '@/pages/storage/hooks/useDeleteArticlesMutation';
import { useStorageArticleFreshness } from '@/pages/storage/hooks/useStorageArticleFreshness';
import { useStorageFilters } from '@/pages/storage/hooks/useStorageFilters';
import { useStorageStatistics } from '@/pages/storage/hooks/useStorageStatistics';
import useWarningVisibleMutation from '@/pages/storage/hooks/useWarningVisibleMutation';
import { isValidKeyword } from '@/pages/storage/utils/isValidKeyword';
import type { GetArticlesStatisticsNewslettersResponse } from '@/apis/articles/articles.api';
import type { Sort } from '@/pages/storage/components/ArticleListControls/ArticleListControls.types';
import StorageIcon from '#/assets/svg/storage.svg';

const MIN_WARNING_LIMIT = 450;

export const Route = createFileRoute('/_bombom/_main/storage')({
  head: () => ({
    meta: [
      {
        name: 'robots',
        content: 'noindex, nofollow',
      },
      {
        title: t('meta.title.storage'),
      },
    ],
  }),
  component: () => (
    <RequireLogin>
      <Storage />
    </RequireLogin>
  ),
  validateSearch: (search: {
    search?: string;
    sort?: Sort;
    newsletterId?: number;
    page?: number;
    unreadOnly?: boolean;
  }) => {
    return {
      search: search.search,
      sort: search.sort,
      newsletterId: search.newsletterId,
      page: search.page,
      unreadOnly: search.unreadOnly,
    };
  },
});

function Storage() {
  const { t } = useTranslation();
  const warningMessages = [
    t('storage.warning.lowCapacity'),
    t('storage.warning.autoDelete'),
  ];
  const device = useDevice();
  const isPC = device === 'pc';
  const isMobile = device === 'mobile';
  useStorageArticleFreshness();
  const [editMode, setEditMode] = useState(false);
  const { data: warningVisibleStatus } = useQuery(
    queries.warningVisibleStatus(),
  );

  const searchParam = useSearch({
    from: '/_bombom/_main/storage',
    select: (state) => state.search,
  });
  const keywordIsValid = isValidKeyword(searchParam);
  const emptyKeyword = !searchParam;
  const keyword = keywordIsValid ? searchParam : undefined;
  const { newsletterFilters, totalStorageCount } =
    useStorageStatistics(keyword);
  const emptyFilters = {
    totalCount: 0,
    newsletters: [],
  } as GetArticlesStatisticsNewslettersResponse;

  const filters =
    emptyKeyword || keywordIsValid
      ? (newsletterFilters ?? emptyFilters)
      : emptyFilters;

  const { mutate: deleteArticles } = useDeleteArticlesMutation();

  const [warningChecked, setWarningChecked] = useState(false);
  const [isWarningClosed, setIsWarningClosed] = useState(false);
  const isWarningVisible =
    !isWarningClosed &&
    warningVisibleStatus?.isVisible &&
    (newsletterFilters?.totalCount ?? 0) >= MIN_WARNING_LIMIT;
  const { mutate: postWarningVisible } = useWarningVisibleMutation();

  useTrackedView('storage_warning_viewed', {}, !!isWarningVisible);
  const handleCloseWarning = () => {
    trackPostHogEvent('storage_warning_dismissed', {
      enabled: warningChecked || !isPC,
    });
    if (warningChecked || !isPC) {
      postWarningVisible({
        isVisible: false,
      });
    }
    setIsWarningClosed(true);
  };

  const enableEditMode = () => {
    trackPostHogEvent('storage_edit_mode_changed', { enabled: true });
    setEditMode(true);
  };

  const disableEditMode = () => {
    trackPostHogEvent('storage_edit_mode_changed', { enabled: false });
    setEditMode(false);
  };

  const { baseQueryParams, handlePageChange, page, resetPage } =
    useStorageFilters();

  return (
    <Container>
      {!isMobile && (
        <>
          {isWarningVisible && (
            <AnnounceBar
              announceText={warningMessages}
              checked={warningChecked}
              onChangeChecked={setWarningChecked}
              onClose={handleCloseWarning}
            />
          )}
          <TitleWrapper>
            <TitleIconBox>
              <StorageIcon color={theme.colors.white} />
            </TitleIconBox>
            <Title>{t('storage.title')}</Title>
          </TitleWrapper>
        </>
      )}

      <ContentWrapper isPC={isPC}>
        {isMobile && isWarningVisible && (
          <AnnounceBar
            announceText={warningMessages}
            checked={warningChecked}
            onChangeChecked={setWarningChecked}
            onClose={handleCloseWarning}
          />
        )}

        <SidebarSection isPC={isPC}>
          {isPC && <QuickMenu />}
          {!newsletterFilters ? (
            <NewsletterFilterSkeleton />
          ) : (
            <NewsLetterFilter filters={filters} />
          )}
          {!isPC && <QuickMenu />}
        </SidebarSection>
        <MainContentSection isPC={isPC}>
          {isPC ? (
            <PCStorageContent
              baseQueryParams={baseQueryParams}
              editMode={editMode}
              enableEditMode={enableEditMode}
              disableEditMode={disableEditMode}
              deleteArticles={(articleIds) => deleteArticles(articleIds)}
              onPageChange={handlePageChange}
              page={page}
              resetPage={resetPage}
              totalStorageCount={totalStorageCount}
            />
          ) : (
            <MobileStorageContent
              baseQueryParams={baseQueryParams}
              editMode={editMode}
              enableEditMode={enableEditMode}
              disableEditMode={disableEditMode}
              deleteArticles={(articleIds) => deleteArticles(articleIds)}
              resetPage={resetPage}
              totalStorageCount={totalStorageCount}
            />
          )}
        </MainContentSection>
      </ContentWrapper>
    </Container>
  );
}

const Container = styled.div`
  width: 100%;
  max-width: 1280px;

  display: flex;
  gap: 24px;
  flex-direction: column;
  align-items: flex-start;
  justify-content: center;
`;

const TitleWrapper = styled.div`
  display: flex;
  gap: 8px;
  align-items: center;
`;

const TitleIconBox = styled.div`
  width: 28px;
  height: 28px;
  padding: 6px;
  border-radius: 14px;

  display: flex;
  align-items: center;
  justify-content: center;

  background-color: ${({ theme }) => theme.colors.primaryBomBom};
`;

const Title = styled.h1`
  font: ${({ theme }) => theme.fonts.t11Bold};
  white-space: nowrap;
`;

const ContentWrapper = styled.div<{ isPC: boolean }>`
  width: 100%;

  display: flex;
  gap: ${({ isPC }) => (isPC ? '32px' : 0)};
  flex-direction: ${({ isPC }) => (isPC ? 'row' : 'column')};
  align-items: flex-start;
`;

const SidebarSection = styled.div<{ isPC: boolean }>`
  width: ${({ isPC }) => (isPC ? '320px' : '100%')};

  display: flex;
  gap: ${({ isPC }) => (isPC ? '20px' : '8px')};
  flex-direction: column;

  order: ${({ isPC }) => (isPC ? 2 : 0)};
`;

const MainContentSection = styled.div<{ isPC: boolean }>`
  width: 100%;

  display: flex;
  flex: 1;
  flex-direction: column;

  order: 1;
`;

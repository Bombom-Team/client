import { useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useQuery } from '@tanstack/react-query';
import {
  createFileRoute,
  useLocation,
  useNavigate,
  useSearch,
} from '@tanstack/react-router';
import { t } from 'i18next';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { queries } from '@/apis/queries';
import AnnounceBar from '@/components/AnnounceBar/AnnounceBar';
import { PC_CONTENT_MAX_WIDTH } from '@/components/PageLayout/PageLayout.constants';
import RequireLogin from '@/hocs/RequireLogin';
import { trackPostHogEvent } from '@/libs/posthog/posthog';
import { useTrackedView } from '@/libs/posthog/useTrackedView';
import MobileStorageContent from '@/pages/storage/components/MobileStorageContent/MobileStorageContent';
import NewsLetterFilter from '@/pages/storage/components/NewsletterFilter/NewsletterFilter';
import NewsletterFilterSkeleton from '@/pages/storage/components/NewsletterFilter/NewsletterFilterSkeleton';
import PCStorageContent from '@/pages/storage/components/PCStorageContent/PCStorageContent';
import QuickMenu from '@/pages/storage/components/QuickMenu/QuickMenu';
import StorageHeader from '@/pages/storage/components/StorageHeader/StorageHeader';
import { useDeleteArticlesMutation } from '@/pages/storage/hooks/useDeleteArticlesMutation';
import { useStorageArticleFreshness } from '@/pages/storage/hooks/useStorageArticleFreshness';
import { useStorageFilters } from '@/pages/storage/hooks/useStorageFilters';
import { useStorageStatistics } from '@/pages/storage/hooks/useStorageStatistics';
import { useStorageUsage } from '@/pages/storage/hooks/useStorageUsage';
import useWarningVisibleMutation from '@/pages/storage/hooks/useWarningVisibleMutation';
import { isValidKeyword } from '@/pages/storage/utils/isValidKeyword';
import type { GetArticlesStatisticsNewslettersResponse } from '@/apis/articles/articles.api';
import type { Sort } from '@/pages/storage/components/ArticleListControls/ArticleListControls.types';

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
  const device = useDevice();
  const isPC = device === 'pc';
  useStorageArticleFreshness();
  const navigate = useNavigate();
  const isOpenedToSelect = useLocation({
    select: (location) => !!location.state.isSelectingArticles,
  });
  const [editMode, setEditMode] = useState(isOpenedToSelect);
  // 모바일에서 글을 고르는 동안에는 선택 화면만 남긴다
  const isMobileSelecting = !isPC && editMode;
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
  const { newsletterFilters } = useStorageStatistics(keyword);
  const { isNearlyFull, isExceeded } = useStorageUsage();
  const warningMessages = isExceeded
    ? [t('storage.warning.exceeded'), t('storage.warning.exceededAutoDelete')]
    : [t('storage.warning.lowCapacity'), t('storage.warning.autoDelete')];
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
    !isMobileSelecting &&
    !isWarningClosed &&
    warningVisibleStatus?.isVisible &&
    isNearlyFull;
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
    if (!isOpenedToSelect) return;
    // 다른 화면에 다녀왔을 때 선택 화면이 다시 열리지 않게 한다
    navigate({
      to: '.',
      search: true,
      state: (prev) => ({ ...prev, isSelectingArticles: undefined }),
      replace: true,
      resetScroll: false,
    });
  };

  const { baseQueryParams, handlePageChange, page, resetPage } =
    useStorageFilters();

  return (
    <Container isPC={isPC}>
      {!isMobileSelecting && (
        <StorageHeader activeTab="all" onSelectDelete={enableEditMode} />
      )}
      {isWarningVisible && (
        <AnnounceBar
          announceText={warningMessages}
          checked={warningChecked}
          onChangeChecked={setWarningChecked}
          onClose={handleCloseWarning}
        />
      )}

      <ContentWrapper>
        {isPC ? (
          <SidebarSection>
            <QuickMenu />
            {!newsletterFilters ? (
              <NewsletterFilterSkeleton />
            ) : (
              <NewsLetterFilter filters={filters} />
            )}
          </SidebarSection>
        ) : (
          !isMobileSelecting && <QuickMenu />
        )}
        <MainContentSection>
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
            />
          ) : (
            <MobileStorageContent
              filters={filters}
              baseQueryParams={baseQueryParams}
              editMode={editMode}
              disableEditMode={disableEditMode}
              deleteArticles={(articleIds) => deleteArticles(articleIds)}
              resetPage={resetPage}
            />
          )}
        </MainContentSection>
      </ContentWrapper>
    </Container>
  );
}

const Container = styled.div<{ isPC: boolean }>`
  width: 100%;
  max-width: ${PC_CONTENT_MAX_WIDTH}px;

  display: flex;
  gap: ${({ isPC }) => (isPC ? '24px' : '16px')};
  flex: 1;
  flex-direction: column;
  align-items: flex-start;
  justify-content: center;
`;

const ContentWrapper = styled.div`
  width: 100%;

  display: flex;
  gap: 32px;
  flex: 1;
  align-items: flex-start;
`;

const SidebarSection = styled.div`
  width: 320px;

  display: flex;
  gap: 20px;
  flex-direction: column;

  order: 2;
`;

const MainContentSection = styled.div`
  width: 100%;
  min-width: 0;

  display: flex;
  flex: 1;
  flex-direction: column;
  align-self: stretch;

  order: 1;
`;

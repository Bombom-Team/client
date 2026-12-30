import { theme } from '@bombom/shared/theme';
import { Button, useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useQuery } from '@tanstack/react-query';
import { createFileRoute } from '@tanstack/react-router';
import { t } from 'i18next';
import { useTranslation } from 'react-i18next';
import { queries } from '@/apis/queries';
import { PC_CONTENT_MAX_WIDTH } from '@/components/PageLayout/PageLayout.constants';
import { useLocale } from '@/libs/i18n/useLocale';
import { useTrackedView } from '@/libs/posthog/useTrackedView';
import EmptyNoticeCard from '@/pages/notice/components/EmptyNoticeCard';
import NoticeCategoryFilter from '@/pages/notice/components/NoticeCategoryFilter';
import NoticeListItem from '@/pages/notice/components/NoticeListItem';
import NoticeListItemSkeleton from '@/pages/notice/components/NoticeListItemSkeleton';
import {
  NOTICE_LIST_SIZE,
  type NoticeCategory,
} from '@/pages/notice/constants/notice';
import { isNoticeCategory } from '@/pages/notice/utils/noticeCategory';
import MegaphoneIcon from '#/assets/svg/megaphone.svg';

const SKELETON_COUNT = 5;

export const Route = createFileRoute('/_bombom/_main/notice')({
  validateSearch: (
    search: Record<string, unknown>,
  ): { category?: NoticeCategory } => ({
    category: isNoticeCategory(search.category) ? search.category : undefined,
  }),
  head: () => ({
    meta: [
      {
        title: t('meta.title.notice'),
      },
      {
        name: 'robots',
        content: 'noindex, nofollow',
      },
    ],
  }),
  component: NoticePage,
});

function NoticePage() {
  const { t } = useTranslation();
  const { category } = Route.useSearch();
  const navigate = Route.useNavigate();
  const language = useLocale();
  const device = useDevice();
  const isPC = device === 'pc';
  const {
    data: notices,
    isLoading,
    isError,
    refetch,
  } = useQuery(queries.notices({ size: NOTICE_LIST_SIZE, language }));
  const { data: representativeNotice } = useQuery(
    queries.representativeNotice({ language }),
  );

  const noticeList = notices?.content ?? [];
  const categoryCounts = noticeList.reduce<
    Partial<Record<NoticeCategory, number>>
  >(
    (counts, { categoryName }) =>
      isNoticeCategory(categoryName)
        ? { ...counts, [categoryName]: (counts[categoryName] ?? 0) + 1 }
        : counts,
    {},
  );

  // 대표 공지는 상단에 고정하고 아래 목록에서는 뺀다
  const pinnedNotice =
    representativeNotice &&
    (!category || representativeNotice.categoryName === category)
      ? representativeNotice
      : undefined;
  const filteredNotices = noticeList.filter(
    ({ noticeId, categoryName }) =>
      noticeId !== pinnedNotice?.noticeId &&
      (!category || categoryName === category),
  );

  // 빈 목록 안내는 조회에 성공했을 때만 보여준다
  const isFetchFailed = isError && !notices;
  const isEmpty = !!notices && noticeList.length === 0 && !pinnedNotice;
  const isFilteredEmpty =
    !!notices && !isEmpty && !pinnedNotice && filteredNotices.length === 0;

  useTrackedView('notice_list_viewed', { count: noticeList.length }, !!notices);
  const handleCategorySelect = (nextCategory?: NoticeCategory) => {
    navigate({ search: { category: nextCategory }, replace: true });
  };

  const handleRetryClick = () => {
    refetch();
  };

  return (
    <Container isPC={isPC}>
      <TitleWrapper>
        {isPC && (
          <TitleIconBox>
            <StyledMegaphoneIcon color={theme.colors.white} />
          </TitleIconBox>
        )}
        <Title isPC={isPC}>{t('notice.title')}</Title>
      </TitleWrapper>

      {isFetchFailed && (
        <FetchErrorWrapper role="alert">
          <FetchErrorText>{t('notice.loadFailed')}</FetchErrorText>
          <Button variant="outlined" onClick={handleRetryClick}>
            {t('notice.retry')}
          </Button>
        </FetchErrorWrapper>
      )}

      {isEmpty && <EmptyNoticeCard />}

      {!isFetchFailed && !isEmpty && (
        <ListSection>
          <NoticeCategoryFilter
            categoryCounts={categoryCounts}
            selectedCategory={category}
            onSelect={handleCategorySelect}
          />

          <NoticeList>
            {isLoading &&
              Array.from({ length: SKELETON_COUNT }, (_, index) => (
                <NoticeListItemSkeleton key={index} />
              ))}
            {pinnedNotice && <NoticeListItem notice={pinnedNotice} isPinned />}
            {filteredNotices.map((notice) => (
              <NoticeListItem key={notice.noticeId} notice={notice} />
            ))}
          </NoticeList>

          {isFilteredEmpty && (
            <FilteredEmptyText>{t('notice.emptyCategory')}</FilteredEmptyText>
          )}
        </ListSection>
      )}
    </Container>
  );
}

// 모바일은 마이페이지에서 들어가는 화면들과 제목 아래 간격(20px)을 맞춘다
const Container = styled.div<{ isPC: boolean }>`
  width: 100%;
  max-width: ${PC_CONTENT_MAX_WIDTH}px;
  margin: 0 auto;

  display: flex;
  gap: ${({ isPC }) => (isPC ? 24 : 20)}px;
  flex: 1;
  flex-direction: column;

  box-sizing: border-box;
`;

const StyledMegaphoneIcon = styled(MegaphoneIcon)`
  display: block;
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

// 모바일은 하단 탭 위에 쌓인 화면이라 마이페이지 하위 화면과 같은 제목 크기를 쓴다
const Title = styled.h1<{ isPC: boolean }>`
  font: ${({ isPC, theme }) => (isPC ? theme.fonts.t11Bold : theme.fonts.t9Bold)};
`;

// 필터 아래 상단선에 목록이 바로 붙도록 간격 없이 쌓는다
const ListSection = styled.div`
  display: flex;
  flex-direction: column;
`;

// 태그·날짜 칸은 가장 긴 행에 맞추고, 각 행이 subgrid로 이 칸을 이어받는다
const NoticeList = styled.ul`
  display: grid;
  grid-template-columns: max-content minmax(0, 1fr) max-content;
`;

const FetchErrorWrapper = styled.div`
  padding: 40px 0;

  display: flex;
  gap: 16px;
  flex-direction: column;
  align-items: center;
`;

const FetchErrorText = styled.p`
  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t6Regular};
`;

const FilteredEmptyText = styled.p`
  padding: 40px 0;

  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t6Regular};
  text-align: center;
`;

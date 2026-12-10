import { theme } from '@bombom/shared/theme';
import { Button } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useQuery } from '@tanstack/react-query';
import { createFileRoute } from '@tanstack/react-router';
import { queries } from '@/apis/queries';
import { useLocale } from '@/libs/i18n/useLocale';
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
        title: '봄봄 | 공지사항',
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
  const { category } = Route.useSearch();
  const navigate = Route.useNavigate();
  const language = useLocale();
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

  const handleCategorySelect = (nextCategory?: NoticeCategory) => {
    navigate({ search: { category: nextCategory }, replace: true });
  };

  const handleRetryClick = () => {
    refetch();
  };

  return (
    <Container>
      <TitleWrapper>
        <TitleIconBox>
          <StyledMegaphoneIcon color={theme.colors.white} />
        </TitleIconBox>
        <Title>공지사항</Title>
      </TitleWrapper>

      {isFetchFailed && (
        <FetchErrorWrapper role="alert">
          <FetchErrorText>공지사항을 불러오지 못했어요</FetchErrorText>
          <Button variant="outlined" onClick={handleRetryClick}>
            다시 시도
          </Button>
        </FetchErrorWrapper>
      )}

      {isEmpty && <EmptyNoticeCard />}

      {!isFetchFailed && !isEmpty && (
        <>
          <NoticeCategoryFilter
            totalCount={noticeList.length}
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
            <FilteredEmptyText>
              이 카테고리의 공지가 아직 없어요
            </FilteredEmptyText>
          )}
        </>
      )}
    </Container>
  );
}

const Container = styled.div`
  width: 100%;
  max-width: 1280px;
  margin: 0 auto;

  display: flex;
  gap: 24px;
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

const Title = styled.h1`
  font: ${({ theme }) => theme.fonts.t11Bold};
`;

const NoticeList = styled.ul`
  display: flex;
  flex-direction: column;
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

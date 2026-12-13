import { theme } from '@bombom/shared/theme';
import { useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { createFileRoute } from '@tanstack/react-router';
import { t } from 'i18next';
import { useTranslation } from 'react-i18next';
import PCMemoContent from '@/pages/memo/components/PCMemoContent/PCMemoContent';
import { useMemoFilters } from '@/pages/memo/hooks/useMemoFilters';
import NewsLetterFilter from '@/pages/storage/components/NewsletterFilter/NewsletterFilter';
import NewsletterFilterSkeleton from '@/pages/storage/components/NewsletterFilter/NewsletterFilterSkeleton';
import QuickMenu from '@/pages/storage/components/QuickMenu/QuickMenu';
import MemoIcon from '#/assets/svg/memo.svg';

export const Route = createFileRoute('/_bombom/_main/memo')({
  head: () => ({
    meta: [
      {
        name: 'robots',
        content: 'noindex, nofollow',
      },
      {
        title: t('meta.title.memo'),
      },
    ],
  }),
  component: MemoPage,
  validateSearch: (search: { newsletterId?: number }) => {
    return {
      newsletterId: search.newsletterId,
    };
  },
});

function MemoPage() {
  const { t } = useTranslation();
  const device = useDevice();
  const isPC = device === 'pc';

  const {
    baseQueryParams,
    newsletterCounts,
    handlePageChange,
    page,
    resetPage,
  } = useMemoFilters();

  return (
    <Container>
      <MainSection>
        <TitleWrapper>
          <BookmarkStorageIcon fill={theme.colors.white} />
          <Title>{t('archive.memo.title')}</Title>
        </TitleWrapper>

        <ContentWrapper isPC={isPC}>
          <SidebarSection isPC={isPC}>
            {isPC && <QuickMenu />}
            {!newsletterCounts ? (
              <NewsletterFilterSkeleton />
            ) : (
              <NewsLetterFilter filters={newsletterCounts} />
            )}
            {!isPC && <QuickMenu />}
          </SidebarSection>

          <MainContentSection isPC={isPC}>
            <PCMemoContent
              baseQueryParams={baseQueryParams}
              onPageChange={handlePageChange}
              page={page}
              resetPage={resetPage}
            />
          </MainContentSection>
        </ContentWrapper>
      </MainSection>
    </Container>
  );
}

const Container = styled.div`
  width: 100%;
  max-width: 1280px;

  display: flex;
  align-items: flex-start;
  justify-content: center;
`;

const MainSection = styled.div`
  width: 100%;

  display: flex;
  gap: 20px;
  flex-direction: column;
  align-items: flex-start;
`;

const TitleWrapper = styled.div`
  display: flex;
  gap: 8px;
  align-items: center;
`;

const Title = styled.h1`
  font: ${({ theme }) => theme.fonts.t11Bold};
`;

const ContentWrapper = styled.div<{ isPC: boolean }>`
  width: 100%;

  display: flex;
  gap: ${({ isPC }) => (isPC ? 32 : 20)}px;
  flex-direction: ${({ isPC }) => (isPC ? 'row' : 'column')};
  align-items: flex-start;
`;

const SidebarSection = styled.div<{ isPC: boolean }>`
  width: ${({ isPC }) => (isPC ? '320px' : '100%')};

  display: flex;
  gap: 20px;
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

const BookmarkStorageIcon = styled(MemoIcon)`
  width: 36px;
  height: 36px;
  padding: 8px;
  border-radius: 50%;

  display: flex;
  align-items: center;
  justify-content: center;

  background-color: ${({ theme }) => theme.colors.primaryBomBom};
  color: ${({ theme }) => theme.colors.white};
  text-align: center;
`;

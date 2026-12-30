import { theme } from '@bombom/shared/theme';
import { useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { createFileRoute } from '@tanstack/react-router';
import { t } from 'i18next';
import { useTranslation } from 'react-i18next';
import { PC_CONTENT_MAX_WIDTH } from '@/components/PageLayout/PageLayout.constants';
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

  const { newsletterId, newsletterCounts, handlePageChange, page } =
    useMemoFilters();

  return (
    <Container>
      <MainSection>
        <TitleWrapper>
          {isPC && <BookmarkStorageIcon fill={theme.colors.white} />}
          <Title isPC={isPC}>{t('archive.memo.title')}</Title>
        </TitleWrapper>

        <ContentWrapper isPC={isPC}>
          <SidebarSection isPC={isPC}>
            {!newsletterCounts ? (
              <NewsletterFilterSkeleton />
            ) : (
              <NewsLetterFilter filters={newsletterCounts} />
            )}
            <QuickMenu />
          </SidebarSection>

          <MainContentSection isPC={isPC}>
            <PCMemoContent
              newsletterId={newsletterId}
              onPageChange={handlePageChange}
              page={page}
            />
          </MainContentSection>
        </ContentWrapper>
      </MainSection>
    </Container>
  );
}

const Container = styled.div`
  width: 100%;
  max-width: ${PC_CONTENT_MAX_WIDTH}px;
  margin-inline: auto;

  display: flex;
  flex: 1;
  align-items: stretch;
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

// 모바일은 하단 탭 위에 쌓인 화면이라 마이페이지 하위 화면과 같은 제목 크기를 쓴다
const Title = styled.h1<{ isPC: boolean }>`
  font: ${({ isPC, theme }) => (isPC ? theme.fonts.t11Bold : theme.fonts.t9Bold)};
`;

const ContentWrapper = styled.div<{ isPC: boolean }>`
  width: 100%;

  display: flex;
  gap: ${({ isPC }) => (isPC ? 32 : 20)}px;
  flex: 1;
  flex-direction: ${({ isPC }) => (isPC ? 'row' : 'column')};
  align-items: flex-start;

  &:has([data-mobile-detail='true']) > aside {
    display: none;
  }
`;

const SidebarSection = styled.aside<{ isPC: boolean }>`
  width: ${({ isPC }) => (isPC ? '215px' : '100%')};

  display: flex;
  gap: 20px;
  flex-direction: column;

  order: 0;
`;

const MainContentSection = styled.div<{ isPC: boolean }>`
  width: 100%;
  min-width: 0;

  display: flex;
  flex: 1;
  flex-direction: column;
  align-self: stretch;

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

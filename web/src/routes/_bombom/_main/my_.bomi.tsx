import { theme } from '@bombom/shared/theme';
import { Button, ChevronIcon, useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useQuery } from '@tanstack/react-query';
import { createFileRoute, Link } from '@tanstack/react-router';
import { t } from 'i18next';
import { Shirt } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { queries } from '@/apis/queries';
import { PC_CONTENT_MAX_WIDTH } from '@/components/PageLayout/PageLayout.constants';
import BomiEditor from '@/pages/bomi/components/BomiEditor';

// 마이페이지 탭 레이아웃 밖의 단독 화면. 모바일은 _main의 뒤로가기 헤더를 쓰고, PC는 마이페이지로 가는 링크를 둔다.
export const Route = createFileRoute('/_bombom/_main/my_/bomi')({
  head: () => ({
    meta: [
      {
        title: t('meta.title.bomi'),
      },
      {
        name: 'robots',
        content: 'noindex, nofollow',
      },
    ],
  }),
  component: BomiPage,
});

function BomiPage() {
  const { t } = useTranslation();
  const device = useDevice();
  const isPC = device === 'pc';
  const {
    data: bomi,
    isError: isBomiError,
    refetch: refetchBomi,
  } = useQuery(queries.myBomi());
  const {
    data: catalogItems,
    isError: isCatalogItemsError,
    refetch: refetchCatalogItems,
  } = useQuery(queries.bomiItems());

  const isFetchFailed =
    (isBomiError && !bomi) || (isCatalogItemsError && !catalogItems);

  const handleRetryClick = () => {
    if (isBomiError) refetchBomi();
    if (isCatalogItemsError) refetchCatalogItems();
  };

  return (
    <Container isPC={isPC}>
      {isPC && (
        <BackLink to="/my">
          <ChevronIcon width={20} height={20} direction="left" />
          {t('bomi.backToMyPage')}
        </BackLink>
      )}

      {/* 모바일은 미리보기를 화면 위까지 채우려고 제목을 헤더에 둔다(_main의 STACKED_HEADER_TITLE_KEYS) */}
      {isPC && (
        <TitleWrapper>
          <TitleIconBox>
            <Shirt size={16} color={theme.colors.white} aria-hidden />
          </TitleIconBox>
          <Title>{t('bomi.title')}</Title>
        </TitleWrapper>
      )}

      {isFetchFailed && (
        <FetchErrorWrapper role="alert">
          <FetchErrorText>{t('bomi.loadFailed')}</FetchErrorText>
          <Button variant="outlined" onClick={handleRetryClick}>
            {t('bomi.retry')}
          </Button>
        </FetchErrorWrapper>
      )}

      {bomi && catalogItems && (
        <BomiEditor bomi={bomi} catalogItems={catalogItems} />
      )}
    </Container>
  );
}

const Container = styled.div<{ isPC: boolean }>`
  width: 100%;
  max-width: ${PC_CONTENT_MAX_WIDTH}px;
  margin: 0 auto;

  display: flex;
  gap: ${({ isPC }) => (isPC ? '24px' : '0')};
  flex-direction: column;
`;

const BackLink = styled(Link)`
  width: fit-content;

  display: flex;
  gap: 4px;
  align-items: center;

  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t5Regular};

  text-decoration: none;
`;

const TitleWrapper = styled.div`
  display: flex;
  gap: 8px;
  align-items: center;
`;

const TitleIconBox = styled.div`
  width: 28px;
  height: 28px;
  border-radius: 50%;

  display: flex;
  align-items: center;
  justify-content: center;

  background-color: ${({ theme }) => theme.colors.primaryBomBom};
`;

const Title = styled.h1`
  font: ${({ theme }) => theme.fonts.t11Bold};
`;

const FetchErrorWrapper = styled.div`
  padding: 40px 0;

  display: flex;
  gap: 12px;
  flex-direction: column;
  align-items: center;
`;

const FetchErrorText = styled.p`
  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t5Regular};
`;

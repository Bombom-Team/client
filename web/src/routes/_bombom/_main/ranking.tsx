import { useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { createFileRoute } from '@tanstack/react-router';
import { t } from 'i18next';
import { useTranslation } from 'react-i18next';
import RankingComingSoon from '@/pages/ranking/components/RankingComingSoon/RankingComingSoon';

export const Route = createFileRoute('/_bombom/_main/ranking')({
  head: () => ({
    meta: [
      {
        name: 'robots',
        content: 'noindex, nofollow',
      },
      {
        title: t('meta.title.ranking'),
      },
    ],
  }),
  component: RankingPage,
});

function RankingPage() {
  const { t } = useTranslation();
  const device = useDevice();
  const isPC = device === 'pc';

  return (
    <Container isPC={isPC}>
      <Title isPC={isPC}>{t('ranking.title')}</Title>
      <RankingComingSoon />
    </Container>
  );
}

const Container = styled.div<{ isPC: boolean }>`
  width: 100%;
  max-width: 1280px;

  display: flex;
  gap: ${({ isPC }) => (isPC ? '24px' : '16px')};
  flex-direction: column;
`;

const Title = styled.h1<{ isPC: boolean }>`
  font: ${({ isPC, theme }) =>
    isPC ? theme.fonts.t11Bold : theme.fonts.t10Bold};
`;

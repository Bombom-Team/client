import { useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { createFileRoute } from '@tanstack/react-router';
import { t } from 'i18next';
import { useTranslation } from 'react-i18next';
import PageTitle from '@/components/PageTitle/PageTitle';
import { trackRankingTabClick } from '@/libs/googleAnalytics/rankingAnalytics';
import LeagueTab from '@/pages/ranking/components/League/LeagueTab';
import NewsletterTab from '@/pages/ranking/components/Newsletter/NewsletterTab';
import ReadingKingTab from '@/pages/ranking/components/ReadingKing/ReadingKingTab';
import ScrollToTopButton from '@/pages/ranking/components/ScrollToTopButton';
import SegmentedTabs from '@/pages/ranking/components/SegmentedTabs';
import { parseRankingSearch } from '@/pages/ranking/utils/rankingSearch';
import type { RankingTabLabel } from '@/libs/googleAnalytics/rankingAnalytics';
import type { RankingTab } from '@/pages/ranking/types/rankingSearch';
import RankingIcon from '#/assets/svg/leaderboard-line.svg';

const DEFAULT_TAB: RankingTab = 'league';

const TAB_LABELS: Record<RankingTab, RankingTabLabel> = {
  league: 'league',
  'reading-king': 'reading_king',
  newsletter: 'newsletter',
};

export const Route = createFileRoute('/_bombom/_main/ranking')({
  validateSearch: parseRankingSearch,
  head: () => ({
    meta: [{ title: t('meta.title.ranking') }],
    // 탭과 정렬이 주소에 남아도 검색에는 한 화면으로 잡힌다.
    links: [{ rel: 'canonical', href: 'https://www.bombom.news/ranking' }],
  }),
  component: RankingPage,
});

function RankingPage() {
  const { t } = useTranslation();
  const device = useDevice();
  const isPC = device === 'pc';
  const navigate = Route.useNavigate();
  const { tab: selectedTab = DEFAULT_TAB } = Route.useSearch();

  const handleTabSelect = (tab: RankingTab) => {
    if (tab === selectedTab) return;

    trackRankingTabClick(TAB_LABELS[tab]);
    navigate({
      search: (prev) => ({
        ...prev,
        tab: tab === DEFAULT_TAB ? undefined : tab,
      }),
      replace: true,
      resetScroll: false,
    });
  };

  return (
    <Container>
      <TitleRow isPC={isPC}>
        {isPC ? (
          <PageTitle icon={RankingIcon}>{t('ranking.title')}</PageTitle>
        ) : (
          <Title>{t('ranking.title')}</Title>
        )}
        {selectedTab === 'newsletter' && (
          <UpdateInfo>{t('ranking.dailyUpdate')}</UpdateInfo>
        )}
      </TitleRow>
      <SegmentedTabs
        label={t('ranking.tabs.label')}
        options={[
          { value: 'league', label: t('ranking.tabs.league') },
          { value: 'reading-king', label: t('ranking.tabs.readingKing') },
          { value: 'newsletter', label: t('ranking.tabs.newsletter') },
        ]}
        selectedValue={selectedTab}
        onSelect={handleTabSelect}
      />
      {selectedTab === 'league' && <LeagueTab />}
      {selectedTab === 'reading-king' && <ReadingKingTab />}
      {selectedTab === 'newsletter' && <NewsletterTab />}
      {/* 리그는 한 조가 20명이라 더 이어서 볼 순위가 없다. */}
      {selectedTab !== 'league' && <ScrollToTopButton />}
    </Container>
  );
}

const Container = styled.div`
  width: 100%;
  max-width: 720px;

  display: flex;
  gap: 12px;
  flex-direction: column;
`;

// 화면 간격(12px)에 더해 다른 화면과 제목 아래 간격(24px)을 맞춘다
const TitleRow = styled.div<{ isPC: boolean }>`
  margin-bottom: ${({ isPC }) => (isPC ? '12px' : '0')};

  display: flex;
  gap: 8px;
  align-items: flex-end;
  justify-content: space-between;
`;

const Title = styled.h1`
  font: ${({ theme }) => theme.fonts.t10Bold};
`;

const UpdateInfo = styled.p`
  color: ${({ theme }) => theme.colors.textTertiary};
  font: ${({ theme }) => theme.fonts.t3Regular};
`;

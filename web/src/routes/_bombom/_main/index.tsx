import { useDevice, isWebView } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useQuery } from '@tanstack/react-query';
import { createFileRoute } from '@tanstack/react-router';
import { t } from 'i18next';
import ReadingKingLeaderboard from '../../../pages/recommend/components/ReadingKingLeaderboard/ReadingKingLeaderboard';
import { queries } from '@/apis/queries';
import { PC_CONTENT_MAX_WIDTH } from '@/components/PageLayout/PageLayout.constants';
import { useIsChallengeAvailable } from '@/hooks/useIsChallengeAvailable';
import { useLocale } from '@/libs/i18n/useLocale';
import AppInstallSection from '@/pages/recommend/components/AppInstallSection/AppInstallSection';
import ChallengeSection from '@/pages/recommend/components/ChallengeSection/ChallengeSection';
import NoticeAnnounceBar from '@/pages/recommend/components/NoticeAnnounceBar/NoticeAnnounceBar';
import SlideCardList from '@/pages/recommend/components/SlideCardList/SlideCardList';
import TrendySection from '@/pages/recommend/components/TrendySection/TrendySection';
import type { Device } from '@bombom/shared/ui-web';

const HOME_TITLE = '봄봄 | 읽고 남기고 쌓는 뉴스레터 리딩 플랫폼';

export const Route = createFileRoute('/_bombom/_main/')({
  head: () => ({
    meta: [
      {
        title: t('meta.title.home'),
      },
      { property: 'og:title', content: HOME_TITLE },
      { name: 'twitter:title', content: HOME_TITLE },
      { property: 'og:url', content: 'https://www.bombom.news' },
    ],
    links: [{ rel: 'canonical', href: 'https://www.bombom.news' }],
  }),
  component: Index,
});

function Index() {
  const device = useDevice();
  const language = useLocale();
  const isChallengeAvailable = useIsChallengeAvailable();
  const { data: representativeNotice } = useQuery(
    queries.representativeNotice({ language }),
  );

  return (
    <Container device={device}>
      {representativeNotice && (
        <NoticeAnnounceBar
          // 공지별 숨김 상태를 마운트 때 읽으므로 대표 공지가 바뀌면 새로 마운트한다
          key={representativeNotice.noticeId}
          notice={representativeNotice}
        />
      )}

      <MainContent device={device}>
        <MainSection device={device}>
          <SlideCardList />
          {isChallengeAvailable && <ChallengeSection />}
          <TrendySection />
        </MainSection>
        <SideSection device={device}>
          <ReadingKingLeaderboard />
          {!isWebView() && <AppInstallSection />}
        </SideSection>
      </MainContent>
    </Container>
  );
}

const Container = styled.div<{ device: Device }>`
  width: 100%;
  max-width: ${PC_CONTENT_MAX_WIDTH}px;
  margin: 0 auto;

  display: flex;
  gap: ${({ device }) =>
    device === 'mobile' ? '20px' : device === 'tablet' ? '24px' : '32px'};
  flex-direction: ${({ device }) =>
    device === 'mobile' ? 'column' : 'column'};
  align-items: flex-start;
`;

const MainContent = styled.div<{ device: Device }>`
  width: 100%;
  max-width: 100%;

  display: flex;
  gap: 16px;
  flex-direction: ${({ device }) => (device === 'mobile' ? 'column' : 'row')};
`;

const MainSection = styled.section<{ device: Device }>`
  width: ${({ device }) => (device === 'mobile' ? '100%' : 'auto')};
  min-width: 0;
  max-width: ${({ device }) => (device === 'mobile' ? 'none' : '840px')};

  display: flex;
  gap: 24px;
  flex: 1;
  flex-direction: column;
`;

const SideSection = styled.div<{ device: Device }>`
  width: ${({ device }) =>
    device === 'mobile' ? '100%' : device === 'tablet' ? '360px' : '400px'};
  max-width: ${({ device }) => (device === 'mobile' ? '400px' : 'none')};
  margin: ${({ device }) => (device === 'mobile' ? '0 auto' : '0')};

  display: flex;
  gap: ${({ device }) => (device === 'mobile' ? '12px' : '24px')};
  flex-direction: column;
  flex-shrink: 0;
`;

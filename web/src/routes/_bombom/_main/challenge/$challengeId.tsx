import { theme } from '@bombom/shared';
import { useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useQuery } from '@tanstack/react-query';
import { createFileRoute, Outlet, useMatch } from '@tanstack/react-router';
import { queries } from '@/apis/queries';
import { PC_CONTENT_MAX_WIDTH } from '@/components/PageLayout/PageLayout.constants';
import Tab from '@/components/Tab/Tab';
import Tabs from '@/components/Tabs/Tabs';
import ChallengeGuideModal from '@/pages/challenge/index/components/ChallengeGuideModal/ChallengeGuideModal';
import ChallengeStreakCard from '@/pages/challenge/index/components/ChallengeStreakCard';
import { useChallengeDetailTabs } from '@/pages/challenge/index/hooks/useChallengeDetailTabs';
import ReviewNotice from '@/pages/challenge/review/components/ReviewNotice';
import { compareDates } from '@/utils/date';
import type { Device } from '@bombom/shared/ui-web';
import type { CSSObject, Theme } from '@emotion/react';
import TrophyIcon from '#/assets/svg/trophy.svg';

export const Route = createFileRoute('/_bombom/_main/challenge/$challengeId')({
  head: () => ({
    meta: [
      {
        title: '봄봄 | 챌린지 상세',
      },
    ],
  }),
  component: ChallengeDetail,
});

function ChallengeDetail() {
  const { challengeId } = Route.useParams();
  const device = useDevice();

  const { data: challengeInfo } = useQuery(
    queries.challengesInfo(Number(challengeId)),
  );

  const isChallengeEnd = challengeInfo
    ? compareDates(new Date(challengeInfo.endDate), new Date()) === -1
    : false;

  const isLastDayOrAfter = challengeInfo
    ? compareDates(new Date(challengeInfo.endDate), new Date()) <= 0
    : false;

  const isReviewTab = useMatch({
    from: '/_bombom/_main/challenge/$challengeId/review',
    shouldThrow: false,
  });

  const { tabs, activeTabId, goToTab } = useChallengeDetailTabs({
    challengeId,
    isChallengeEnd,
    isLastDayOrAfter,
  });

  return (
    <>
      <Container>
        {device !== 'mobile' && (
          <TitleWrapper>
            <TitleIconBox>
              <TrophyIcon width={20} height={20} color={theme.colors.white} />
            </TitleIconBox>
            <Title>챌린지</Title>
          </TitleWrapper>
        )}

        <ContentWrapper device={device}>
          <NavigationWrapper device={device}>
            <TabsWrapper device={device}>
              <Tabs direction={device === 'mobile' ? 'horizontal' : 'vertical'}>
                {tabs.map((tab) => (
                  <Tab
                    key={tab.id}
                    value={tab.id}
                    label={tab.label}
                    onTabSelect={() => goToTab(tab.path)}
                    selected={activeTabId === tab.id}
                    aria-controls={`panel-${tab.id}`}
                    textAlign="start"
                  />
                ))}
              </Tabs>
            </TabsWrapper>
            <ChallengeStreakCard challengeId={Number(challengeId)} />
          </NavigationWrapper>

          <TabPanel>
            {isReviewTab && <ReviewNotice />}
            <Outlet />
          </TabPanel>
        </ContentWrapper>
      </Container>
      <ChallengeGuideModal challengeId={Number(challengeId)} />
    </>
  );
}

const Container = styled.div`
  width: 100%;
  max-width: ${PC_CONTENT_MAX_WIDTH}px;
  margin: 0 auto;

  display: flex;
  gap: 24px;
  flex-direction: column;
  align-items: flex-start;

  box-sizing: border-box;
`;

const TitleWrapper = styled.div`
  display: flex;
  gap: 8px;
  align-items: center;
  justify-content: center;
`;

const TitleIconBox = styled.div`
  width: 28px;
  height: 28px;
  border-radius: 50%;

  display: flex;
  gap: 8px;
  align-items: center;
  justify-content: center;

  background-color: ${({ theme }) => theme.colors.primaryBomBom};
`;

const Title = styled.h1`
  font: ${({ theme }) => theme.fonts.t11Bold};
`;

const ContentWrapper = styled.div<{ device: Device }>`
  width: 100%;

  display: flex;
  gap: ${({ device }) => (device === 'mobile' ? '16px' : '20px')};
  flex-direction: ${({ device }) => (device === 'mobile' ? 'column' : 'row')};
  align-items: flex-start;
  align-self: stretch;
`;

const NavigationWrapper = styled.div<{ device: Device }>`
  width: ${({ device }) => (device === 'mobile' ? '100%' : '220px')};

  display: flex;
  gap: 16px;
  flex-direction: column;
  flex-shrink: 0;

  box-sizing: border-box;
`;

const TabsWrapper = styled.div<{ device: Device }>`
  width: 100%;

  display: flex;
  flex-direction: column;

  box-sizing: border-box;

  order: 0;

  ${({ device, theme }) => tabsWrapperStyles[device](theme)}
`;

const tabsWrapperStyles: Record<Device, (theme: Theme) => CSSObject> = {
  pc: (theme) => ({
    border: `1px solid ${theme.colors.stroke}`,
    borderRadius: '12px',
    padding: '16px',
  }),
  tablet: (theme) => ({
    border: `1px solid ${theme.colors.stroke}`,
    borderRadius: '12px',
    padding: '16px',
  }),
  mobile: () => ({
    gap: '8px',
    overflowX: 'auto',
    '&::-webkit-scrollbar': {
      display: 'none',
    },
    scrollbarWidth: 'none',
  }),
};

const TabPanel = styled.div`
  width: 100%;
  min-width: 0;

  display: flex;
  gap: 16px;
  flex: 1;
  flex-direction: column;
`;

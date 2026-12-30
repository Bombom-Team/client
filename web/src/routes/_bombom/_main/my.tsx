import { theme } from '@bombom/shared/theme';
import { useDevice, isWebView } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import {
  createFileRoute,
  Outlet,
  useMatchRoute,
  useNavigate,
} from '@tanstack/react-router';
import { t } from 'i18next';
import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { PC_CONTENT_MAX_WIDTH } from '@/components/PageLayout/PageLayout.constants';
import Tab from '@/components/Tab/Tab';
import Tabs from '@/components/Tabs/Tabs';
import { useIsChallengeAvailable } from '@/hooks/useIsChallengeAvailable';
import BomiCard from '@/pages/my-page/components/BomiCard';
import MyPageMobileLayout from '@/pages/my-page/components/MyPageMobileLayout';
import ReadingCompanionCard from '@/pages/my-page/components/ReadingCompanionCard';
import type { Device } from '@bombom/shared/ui-web';
import type { CSSObject, Theme } from '@emotion/react';
import AvatarIcon from '#/assets/svg/avatar.svg';

const DEFAULT_TABS = [
  { id: 'profile', labelKey: 'profile', to: '/my/profile' },
  {
    id: 'reading-activity',
    labelKey: 'readingActivity',
    to: '/my/reading-activity',
  },
  { id: 'challenges', labelKey: 'challenges', to: '/my/challenges' },
  { id: 'newsletters', labelKey: 'newsletters', to: '/my/newsletters' },
  { id: 'rewards', labelKey: 'rewards', to: '/my/rewards' },
] as const;

const WEBVIEW_TABS = [
  {
    id: 'notification',
    labelKey: 'notification',
    to: '/my/notification',
  },
] as const;

type MyPageTabTo =
  | (typeof DEFAULT_TABS)[number]['to']
  | (typeof WEBVIEW_TABS)[number]['to'];

export const Route = createFileRoute('/_bombom/_main/my')({
  head: () => ({
    meta: [
      {
        title: t('meta.title.my'),
      },
      {
        name: 'robots',
        content: 'noindex, nofollow',
      },
    ],
  }),
  component: MyPage,
});

function MyPage() {
  const { t } = useTranslation();
  const device = useDevice();
  const matchRoute = useMatchRoute();
  const navigate = useNavigate();
  const tabsWrapperRef = useRef<HTMLDivElement>(null);
  const isChallengeAvailable = useIsChallengeAvailable();

  const tabs = (
    isWebView() ? [...DEFAULT_TABS, ...WEBVIEW_TABS] : [...DEFAULT_TABS]
  ).filter((tab) => isChallengeAvailable || tab.id !== 'challenges');

  const activeTabId =
    tabs.find((tab) => matchRoute({ to: tab.to }))?.id ?? 'profile';

  const handleTabSelect = (to: MyPageTabTo) => {
    navigate({ to, replace: true });
  };

  // 가로로 넘치는 탭 줄에서 선택된 탭이 가려져 있으면 보이는 곳으로 옮긴다.
  // 앱이 글자 배율을 넣어 탭 크기가 바뀔 때도 다시 맞춘다.
  useEffect(() => {
    const tabsWrapper = tabsWrapperRef.current;
    const selectedTab = tabsWrapper?.querySelector<HTMLElement>(
      `[data-tab-id="${activeTabId}"]`,
    );
    if (!tabsWrapper || !selectedTab) return;

    const showSelectedTab = () => {
      const wrapperRect = tabsWrapper.getBoundingClientRect();
      const tabRect = selectedTab.getBoundingClientRect();
      const isFullyVisible =
        tabRect.left >= wrapperRect.left && tabRect.right <= wrapperRect.right;
      if (isFullyVisible) return;

      tabsWrapper.scrollLeft +=
        tabRect.left -
        wrapperRect.left -
        (wrapperRect.width - tabRect.width) / 2;
    };

    const resizeObserver = new ResizeObserver(showSelectedTab);
    resizeObserver.observe(selectedTab);

    return () => resizeObserver.disconnect();
  }, [activeTabId, device]);

  // 모바일·태블릿은 하단 탭의 마이페이지가 메뉴 목록을 열고, 하위 화면은 탭 없이 단독으로 보여준다
  if (device !== 'pc') return <MyPageMobileLayout />;

  return (
    <Container>
      <TitleWrapper>
        <TitleIconBox>
          <AvatarIcon width={20} height={20} color={theme.colors.white} />
        </TitleIconBox>
        <Title>{t('my.title')}</Title>
      </TitleWrapper>

      <ContentWrapper device={device}>
        <SideColumn device={device}>
          <TabsWrapper ref={tabsWrapperRef} device={device}>
            <Tabs direction="vertical">
              {tabs.map((tab) => (
                <Tab
                  key={tab.id}
                  value={tab.id}
                  label={t(`my.tabs.${tab.labelKey}`)}
                  onTabSelect={() => handleTabSelect(tab.to)}
                  selected={activeTabId === tab.id}
                  aria-controls={`panel-${tab.id}`}
                  data-tab-id={tab.id}
                  textAlign="start"
                />
              ))}
            </Tabs>
          </TabsWrapper>
          <BomiCard />
          <ReadingCompanionCard />
        </SideColumn>

        <TabPanel
          id={`panel-${activeTabId}`}
          role="tabpanel"
          aria-labelledby={`tab-${activeTabId}`}
        >
          <Outlet />
        </TabPanel>
      </ContentWrapper>
    </Container>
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

const SideColumn = styled.div<{ device: Device }>`
  width: ${({ device }) => (device === 'mobile' ? '100%' : '280px')};

  display: flex;
  gap: ${({ device }) => (device === 'mobile' ? '0' : '20px')};
  flex-direction: column;
  flex-shrink: 0;

  box-sizing: border-box;

  order: 0;
`;

const TabsWrapper = styled.div<{ device: Device }>`
  width: 100%;

  display: flex;
  flex-direction: column;

  box-sizing: border-box;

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

  flex: 1;

  animation: fadein 0.2s ease-in-out;

  order: 1;

  @keyframes fadein {
    from {
      opacity: 0;
      transform: translateY(-8px);
    }

    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
`;

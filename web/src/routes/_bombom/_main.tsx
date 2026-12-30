import { isIOS, useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useQuery } from '@tanstack/react-query';
import {
  createFileRoute,
  Outlet,
  useRouterState,
} from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { queries } from '@/apis/queries';
import HeaderNavButtons from '@/components/Header/HeaderNavButtons';
import MobileDetailHeader from '@/components/Header/MobileDetailHeader';
import MobileMainHeader from '@/components/Header/MobileMainHeader';
import { PC_CONTENT_MAX_WIDTH } from '@/components/PageLayout/PageLayout.constants';
import { useAuth } from '@/contexts/AuthContext';
import { useActiveNav } from '@/hooks/useActiveNav';

// 하단 탭 화면 위에 쌓이는 화면. 모바일에서는 메인 헤더 대신 뒤로가기만 있는 헤더를 쓴다.
// 문의 채팅 화면은 자체 뒤로가기 줄이 있어 제외한다.
const STACKED_PATHS = [
  '/memo',
  '/guide',
  '/notice',
  '/support',
  '/support/inquiry',
];

// 본문에 제목을 두지 않고 헤더에 제목을 보여주는 화면(제목 i18n key).
// 미리보기를 화면 위까지 채우는 꾸미기 화면처럼 본문 첫 줄에 제목을 둘 수 없을 때만 등록한다.
const STACKED_HEADER_TITLE_KEYS = {
  '/my/bomi': 'bomi.title',
} as const;

type StackedHeaderTitleKey =
  (typeof STACKED_HEADER_TITLE_KEYS)[keyof typeof STACKED_HEADER_TITLE_KEYS];

const getStackedHeaderTitleKey = (
  pathname: string,
): StackedHeaderTitleKey | undefined => {
  const path = pathname.replace(/\/$/, '');
  return path in STACKED_HEADER_TITLE_KEYS
    ? STACKED_HEADER_TITLE_KEYS[path as keyof typeof STACKED_HEADER_TITLE_KEYS]
    : undefined;
};

const isStackedPath = (pathname: string) => {
  const path = pathname.replace(/\/$/, '');
  return path.startsWith('/my/') || STACKED_PATHS.includes(path);
};

export const Route = createFileRoute('/_bombom/_main')({
  component: RouteComponent,
});

function RouteComponent() {
  const { t } = useTranslation();
  const activeNav = useActiveNav();
  const device = useDevice();
  const isPC = device === 'pc';
  const { userProfile } = useAuth();
  // 모바일은 헤더에 고객센터 버튼이 없어 하단 탭의 마이페이지에 읽지 않은 문의 답변을 표시한다
  const { data: unreadStatus } = useQuery({
    ...queries.inquiryUnreadStatus(),
    enabled: !isPC && !!userProfile,
  });
  // iOS는 화면이 홈 인디케이터 아래까지 이어져(앱도 iOS에서는 WebView를 화면 끝까지 펼친다) 떠 있는 pill 탭을 쓴다.
  // 다른 기기는 앱이 화면 아래 여백을 네이티브로 칠하므로 화면 아래에 붙은 바를 쓴다.
  const isFloatingNav = isIOS();
  const isStackedRoute = useRouterState({
    select: ({ location }) => isStackedPath(location.pathname),
  });
  const headerTitleKey = useRouterState({
    select: ({ location }) => getStackedHeaderTitleKey(location.pathname),
  });

  return (
    <>
      {!isPC &&
        (isStackedRoute ? (
          <MobileDetailHeader title={headerTitleKey && t(headerTitleKey)} />
        ) : (
          <MobileMainHeader />
        ))}
      <Content>
        <Outlet />
      </Content>
      {!isPC && (
        <>
          <BottomNavSafeArea />
          <BottomNavWrapper isFloating={isFloatingNav}>
            <HeaderNavButtons
              activeNav={activeNav}
              device={device}
              hasUnreadInquiry={!!unreadStatus?.hasUnread}
            />
          </BottomNavWrapper>
        </>
      )}
    </>
  );
}

/*
 * 메뉴 화면들의 본문 폭을 여기서 한 번만 정한다. 화면은 폭을 따로 정하지 않고, 더 좁아야 할 때만(랭킹 등) 안에서 줄인다.
 * 빈 화면처럼 남은 높이를 채우는 화면이 있어 높이도 이어 준다.
 */
const Content = styled.div`
  width: 100%;
  max-width: ${PC_CONTENT_MAX_WIDTH}px;

  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: center;
`;

const BottomNavSafeArea = styled.div`
  width: 100%;
  height: calc(
    ${({ theme }) => `${theme.heights.bottomNav} + ${theme.safeArea.bottom}`}
  );
`;

/*
 * iOS의 하단 탭은 화면 아래에 떠 있는 pill 형태다. 바깥 여백(8px)과 바 높이를 합쳐 theme.heights.bottomNav를 유지해
 * bottomNav 높이로 위치를 잡는 플로팅 버튼·하단 고정 요소의 간격이 바뀌지 않게 한다.
 * 반투명 흰색은 theme.colors.white 뒤에 16진수 불투명도를 붙인다(B3 ≈ 70%, B8 ≈ 72%).
 * 다른 기기는 화면 아래에 붙은 흰 바로, 홈 인디케이터 여백까지 바가 덮는다.
 */
const BottomNavWrapper = styled.nav<{ isFloating: boolean }>`
  position: fixed;
  right: ${({ isFloating }) => (isFloating ? '12px' : '0')};
  bottom: ${({ isFloating, theme }) =>
    isFloating ? `calc(${theme.safeArea.bottom} + 8px)` : '0'};
  left: ${({ isFloating }) => (isFloating ? '12px' : '0')};
  z-index: ${({ theme }) => theme.zIndex.header};
  height: ${({ isFloating, theme }) =>
    isFloating
      ? `calc(${theme.heights.bottomNav} - 8px)`
      : `calc(${theme.heights.bottomNav} + ${theme.safeArea.bottom})`};
  padding: ${({ isFloating, theme }) =>
    isFloating ? '4px' : `8px 12px calc(8px + ${theme.safeArea.bottom})`};
  border: ${({ isFloating, theme }) =>
    isFloating && `1px solid ${theme.colors.white}B3`};
  border-top: ${({ isFloating, theme }) =>
    !isFloating && `1px solid ${theme.colors.stroke}`};
  border-radius: ${({ isFloating }) => (isFloating ? '28px' : '0')};
  box-shadow: ${({ isFloating }) =>
    isFloating
      ? '0 8px 24px rgb(0 0 0 / 12%), 0 0 0 1px rgb(0 0 0 / 4%)'
      : '0 -8px 12px -6px rgb(0 0 0 / 10%)'};

  display: flex;
  align-items: center;
  justify-content: space-around;

  background: ${({ isFloating, theme }) =>
    isFloating ? `${theme.colors.white}B8` : theme.colors.white};

  backdrop-filter: ${({ isFloating }) =>
    isFloating && 'blur(20px) saturate(180%)'};
`;

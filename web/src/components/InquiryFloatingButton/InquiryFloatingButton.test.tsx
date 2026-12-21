import { theme } from '@bombom/shared/theme';
import { useDevice } from '@bombom/shared/ui-web';
import { ThemeProvider } from '@emotion/react';
import { useQuery } from '@tanstack/react-query';
import { useMatchRoute, useNavigate } from '@tanstack/react-router';
import { fireEvent, render, screen } from '@testing-library/react';
import InquiryFloatingButton from './InquiryFloatingButton';
import { useAuth } from '@/contexts/AuthContext';

jest.mock('@bombom/shared/env', () => ({
  ENV: { baseUrl: 'https://api.example.com' },
}));
jest.mock('@bombom/shared/ui-web', () => ({
  ...jest.requireActual('@bombom/shared/ui-web'),
  useDevice: jest.fn(),
}));
jest.mock('@tanstack/react-query', () => ({
  ...jest.requireActual('@tanstack/react-query'),
  useQuery: jest.fn(),
}));
jest.mock('@/contexts/AuthContext', () => ({
  useAuth: jest.fn(),
}));
jest.mock('@tanstack/react-router', () => ({
  useMatchRoute: jest.fn(),
  useNavigate: jest.fn(),
  Link: ({ children, ...props }: { children: React.ReactNode; to: string }) => (
    <a {...props}>{children}</a>
  ),
}));

const BUTTON_LABEL = '1:1 채팅 문의';
const CLOSE_LABEL = '문의 창 닫기';
const PANEL_NAME = '1:1 채팅 문의';

/**
 * `$param` 자리를 실제 경로 조각으로 바꿔 비교해, 라우터의 경로 매칭을 흉내낸다.
 * fuzzy는 접두사 일치, 그 외에는 전체 일치로 다룬다.
 */
const mockRouteMatch = (currentPath: string) => {
  const matchRoute = ({ to, fuzzy }: { to: string; fuzzy?: boolean }) => {
    const pattern = to.replace(/\$[^/]+/g, '[^/]+');
    const matcher = new RegExp(`^${pattern}${fuzzy ? '(/|$)' : '$'}`);

    return matcher.test(currentPath) ? {} : false;
  };

  jest.mocked(useMatchRoute).mockReturnValue(matchRoute as never);
};

const mockNavigate = jest.fn();

const renderButton = ({
  device = 'pc',
  path = '/',
  hasUnread = false,
  isLoggedIn = true,
  isAuthLoading = false,
}: {
  device?: string;
  path?: string;
  hasUnread?: boolean;
  isLoggedIn?: boolean;
  isAuthLoading?: boolean;
} = {}) => {
  jest.mocked(useDevice).mockReturnValue(device as never);
  jest
    .mocked(useAuth)
    .mockReturnValue({ isLoading: isAuthLoading, isLoggedIn } as never);
  jest.mocked(useNavigate).mockReturnValue(mockNavigate as never);
  jest.mocked(useQuery).mockReturnValue({ data: { hasUnread } } as never);
  mockRouteMatch(path);

  return render(
    <ThemeProvider theme={theme}>
      <InquiryFloatingButton />
    </ThemeProvider>,
  );
};

describe('InquiryFloatingButton', () => {
  it('PC의 일반 화면에서는 문의 버튼을 노출한다.', () => {
    renderButton({ path: '/challenge' });

    expect(screen.queryByLabelText(BUTTON_LABEL)).not.toBeNull();
  });

  it('모바일 회원에게는 프로필 메뉴로 진입하므로 문의 버튼을 노출하지 않는다.', () => {
    renderButton({ device: 'mobile', path: '/challenge' });

    expect(screen.queryByLabelText(BUTTON_LABEL)).toBeNull();
  });

  it('모바일 비회원에게는 문의 버튼을 노출하고, 누르면 새 문의 화면으로 이동한다.', () => {
    mockNavigate.mockClear();
    renderButton({ device: 'mobile', path: '/', isLoggedIn: false });

    fireEvent.click(screen.getByLabelText(BUTTON_LABEL));

    expect(mockNavigate).toHaveBeenCalledWith({ to: '/support/inquiry/new' });
    expect(screen.queryByRole('dialog', { name: PANEL_NAME })).toBeNull();
  });

  it('모바일 비회원이라도 홈이 아닌 화면에서는 문의 버튼을 노출하지 않는다.', () => {
    renderButton({ device: 'mobile', path: '/storage', isLoggedIn: false });

    expect(screen.queryByLabelText(BUTTON_LABEL)).toBeNull();
  });

  it('로그인 여부를 확인하는 동안에는 모바일에서 문의 버튼을 노출하지 않는다.', () => {
    renderButton({
      device: 'mobile',
      path: '/',
      isLoggedIn: false,
      isAuthLoading: true,
    });

    expect(screen.queryByLabelText(BUTTON_LABEL)).toBeNull();
  });

  it('고객센터 화면에서는 진입점이 이미 있어 문의 버튼을 노출하지 않는다.', () => {
    renderButton({ path: '/support/inquiry' });

    expect(screen.queryByLabelText(BUTTON_LABEL)).toBeNull();
  });

  it('아티클 상세에서는 읽기 노트 패널과 겹쳐 문의 버튼을 노출하지 않는다.', () => {
    renderButton({ path: '/articles/123' });

    expect(screen.queryByLabelText(BUTTON_LABEL)).toBeNull();
  });

  it('가이드 상세에서는 읽기 노트 패널과 겹쳐 문의 버튼을 노출하지 않는다.', () => {
    renderButton({ path: '/articles/guide/5' });

    expect(screen.queryByLabelText(BUTTON_LABEL)).toBeNull();
  });

  it('문의 버튼을 누르면 화면 이동 없이 문의 패널을 열고 패널로 포커스를 옮긴다.', () => {
    renderButton({ path: '/challenge' });

    fireEvent.click(screen.getByLabelText(BUTTON_LABEL));

    const panel = screen.getByRole('dialog', { name: PANEL_NAME });
    expect(document.activeElement).toBe(panel);
    expect(
      screen
        .getAllByLabelText(CLOSE_LABEL)
        .some((element) => element.getAttribute('aria-expanded') === 'true'),
    ).toBe(true);
  });

  it('키보드로 패널의 닫기 버튼을 누르면 닫는 애니메이션이 끝난 뒤 패널을 닫고 문의 버튼으로 포커스를 돌려준다.', () => {
    renderButton({ path: '/challenge' });
    fireEvent.click(screen.getByLabelText(BUTTON_LABEL));
    const panel = screen.getByRole('dialog', { name: PANEL_NAME });
    const panelCloseButton = screen
      .getAllByLabelText(CLOSE_LABEL)
      .find((element) => !element.hasAttribute('aria-expanded'));

    // 키보드로 누른 click은 detail이 0이다
    fireEvent.click(panelCloseButton!, { detail: 0 });
    expect(screen.queryByRole('dialog', { name: PANEL_NAME })).not.toBeNull();

    fireEvent.animationEnd(panel);

    expect(screen.queryByRole('dialog', { name: PANEL_NAME })).toBeNull();
    expect(document.activeElement).toBe(screen.getByLabelText(BUTTON_LABEL));
  });

  it('마우스로 패널의 닫기 버튼을 누르면 패널을 닫되 문의 버튼으로 포커스를 옮기지 않는다.', () => {
    renderButton({ path: '/challenge' });
    fireEvent.click(screen.getByLabelText(BUTTON_LABEL));
    const panel = screen.getByRole('dialog', { name: PANEL_NAME });
    const panelCloseButton = screen
      .getAllByLabelText(CLOSE_LABEL)
      .find((element) => !element.hasAttribute('aria-expanded'));

    fireEvent.click(panelCloseButton!, { detail: 1 });
    fireEvent.animationEnd(panel);

    expect(screen.queryByRole('dialog', { name: PANEL_NAME })).toBeNull();
    expect(document.activeElement).not.toBe(
      screen.getByLabelText(BUTTON_LABEL),
    );
  });

  it('읽지 않은 문의가 있으면 패널의 채팅 탭 이름으로 읽지 않은 문의가 있음을 알린다.', () => {
    renderButton({ path: '/challenge', hasUnread: true });

    fireEvent.click(
      screen.getByLabelText('1:1 채팅 문의 (읽지 않은 문의 있음)'),
    );

    expect(
      screen.queryByRole('button', { name: '채팅 (읽지 않은 문의 있음)' }),
    ).not.toBeNull();
  });
});

import { theme } from '@bombom/shared/theme';
import { ThemeProvider } from '@emotion/react';
import { fireEvent, render, screen } from '@testing-library/react';
import HeaderNavButtons from './HeaderNavButtons';
import { trackEvent } from '@/libs/googleAnalytics/gaEvents';
import type { Device } from '@bombom/shared/ui-web';
import type { ComponentProps } from 'react';

jest.mock('@tanstack/react-router', () => ({
  Link: ({ children, ...props }: ComponentProps<'a'> & { to: string }) => (
    <a {...props}>{children}</a>
  ),
}));
jest.mock('@/libs/googleAnalytics/gaEvents', () => ({ trackEvent: jest.fn() }));

const renderNavButtons = (device: Device) =>
  render(
    <ThemeProvider theme={theme}>
      <HeaderNavButtons activeNav="storage" device={device} />
    </ThemeProvider>,
  );

const getNavLink = (label: string) => {
  const link = screen.getByText(label).closest('a');
  if (!link) throw new Error(`${label} 메뉴 링크가 없습니다.`);
  return link;
};

describe('HeaderNavButtons', () => {
  it.each<[Device, string]>([
    ['mobile', 'mobile'],
    ['tablet', 'tablet'],
    ['pc', 'desktop'],
  ])(
    '%s에서 랭킹 메뉴를 누르면 기기 라벨로 메뉴 클릭 이벤트를 한 번 보낸다',
    (device, label) => {
      renderNavButtons(device);

      fireEvent.click(getNavLink('랭킹'));

      expect(trackEvent).toHaveBeenCalledTimes(1);
      expect(trackEvent).toHaveBeenCalledWith({
        category: 'Ranking',
        action: '랭킹 메뉴 클릭',
        label,
      });
    },
  );

  it.each<Device>(['mobile', 'pc'])(
    '%s에서 투데이 메뉴 없이 뉴스레터 메뉴가 투데이 탭으로 연결된다',
    (device) => {
      renderNavButtons(device);

      expect(screen.queryByText('투데이')).toBeNull();
      expect(getNavLink('뉴스레터').getAttribute('to')).toBe('/today');
    },
  );

  it('다른 메뉴를 누르면 랭킹 메뉴 클릭 이벤트를 보내지 않는다', () => {
    renderNavButtons('pc');

    fireEvent.click(getNavLink('뉴스레터'));

    expect(trackEvent).not.toHaveBeenCalled();
  });
});

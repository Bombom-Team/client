import { theme } from '@bombom/shared/theme';
import { ThemeProvider } from '@emotion/react';
import { fireEvent, render, screen } from '@testing-library/react';
import ToggleSwitch from './ToggleSwitch';

const handleClick = jest.fn();

const renderToggle = (checked: boolean, disabled = false) =>
  render(
    <ThemeProvider theme={theme}>
      <ToggleSwitch checked={checked} disabled={disabled} onClick={handleClick}>
        읽음 제외
      </ToggleSwitch>
    </ThemeProvider>,
  );

describe('ToggleSwitch', () => {
  beforeEach(() => handleClick.mockClear());

  it.each([true, false])(
    'checked가 %s이면 스크린리더에 같은 상태를 알린다',
    (checked) => {
      renderToggle(checked);

      const toggle = screen.getByRole('switch', { name: '읽음 제외' });
      expect(toggle.getAttribute('aria-checked')).toBe(String(checked));
    },
  );

  it('라벨을 누르면 onClick을 호출한다', () => {
    renderToggle(false);

    fireEvent.click(screen.getByText('읽음 제외'));

    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('비활성화되면 눌러도 onClick을 호출하지 않는다', () => {
    renderToggle(false, true);

    fireEvent.click(screen.getByRole('switch'));

    expect(handleClick).not.toHaveBeenCalled();
  });
});

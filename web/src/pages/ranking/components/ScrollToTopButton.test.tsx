import { theme } from '@bombom/shared/theme';
import { ThemeProvider } from '@emotion/react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import ScrollToTopButton from './ScrollToTopButton';

const scrollPageTo = (scrollY: number) => {
  Object.defineProperty(window, 'scrollY', {
    configurable: true,
    value: scrollY,
  });
  fireEvent.scroll(window);
};

const queryButton = () => screen.queryByRole('button', { name: '맨 위로' });

beforeEach(() => {
  scrollPageTo(0);
  window.scrollTo = jest.fn();
});

describe('ScrollToTopButton', () => {
  it('화면을 내렸을 때만 보이고 누르면 맨 위로 올린다', async () => {
    render(
      <ThemeProvider theme={theme}>
        <ScrollToTopButton />
      </ThemeProvider>,
    );
    expect(queryButton()).toBeNull();

    scrollPageTo(900);
    fireEvent.click(await screen.findByRole('button', { name: '맨 위로' }));
    expect(window.scrollTo).toHaveBeenCalledWith(
      expect.objectContaining({ top: 0 }),
    );

    scrollPageTo(0);
    await waitFor(() => expect(queryButton()).toBeNull());
  });
});

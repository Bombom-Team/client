import { theme } from '@bombom/shared/theme';
import { ThemeProvider } from '@emotion/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, within } from '@testing-library/react';
import Podium from './Podium';
import type { ReadingKingRank } from '../../types/readingKing';

jest.mock('@bombom/shared/env', () => ({
  ENV: { baseUrl: 'https://api.example.com' },
}));
jest.mock('@/apis/bomi/bomi.api', () => ({
  getBomiItems: jest.fn().mockResolvedValue([]),
}));

const createRank = (rank: number, nickname: string): ReadingKingRank => ({
  rank,
  nickname,
  podiumText: `${100 - rank}개 읽음`,
  rowText: `${100 - rank}개 읽음`,
  leagueTier: null,
  badges: null,
  bomi: null,
});

const renderPodium = (
  ranks: ReadingKingRank[],
  onBomiClick: (item: ReadingKingRank) => void = jest.fn(),
) =>
  render(
    <ThemeProvider theme={theme}>
      <QueryClientProvider client={new QueryClient()}>
        <Podium ranks={ranks} onBomiClick={onBomiClick} />
      </QueryClientProvider>
    </ThemeProvider>,
  );

const getBooksImages = () =>
  screen
    .getAllByRole('listitem')
    .map((place) => place.querySelector('img')?.getAttribute('src'));

describe('Podium', () => {
  it('순위에 맞는 색의 책갈피를 그린다', () => {
    renderPodium([
      createRank(1, '책읽는고래'),
      createRank(2, '아침햇살'),
      createRank(3, '활자수집가'),
    ]);

    expect(getBooksImages()).toEqual([
      '/assets/avif/podium-first-gold.avif',
      '/assets/avif/podium-second-silver.avif',
      '/assets/avif/podium-third-bronze.avif',
    ]);
  });

  it('공동 순위면 자리가 달라도 같은 색의 책갈피를 그린다', () => {
    renderPodium([
      createRank(1, '책읽는고래'),
      createRank(1, '아침햇살'),
      createRank(1, '활자수집가'),
    ]);

    expect(getBooksImages()).toEqual([
      '/assets/avif/podium-first-gold.avif',
      '/assets/avif/podium-second-gold.avif',
      '/assets/avif/podium-third-gold.avif',
    ]);
    expect(screen.getAllByText('1위')).toHaveLength(3);
  });

  it('자동 닉네임이 길면 번호를 빼고 보여 준다', () => {
    renderPodium([createRank(1, '강렬한고슴도치#4821')]);

    const [firstPlace] = screen.getAllByRole('listitem');
    expect(firstPlace).toBeDefined();
    expect(
      within(firstPlace as HTMLElement).getByText('강렬한고슴도치'),
    ).not.toBeNull();
    expect(screen.queryByText(/#4821/)).toBeNull();
  });

  it('봄이를 누르면 그 회원으로 봄이 보기를 연다', () => {
    const onBomiClick = jest.fn();
    const second = createRank(2, '아침햇살');
    renderPodium([createRank(1, '책읽는고래'), second], onBomiClick);

    fireEvent.click(screen.getByRole('button', { name: /아침햇살/ }));

    expect(onBomiClick).toHaveBeenCalledWith(second);
  });
});

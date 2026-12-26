import { ThemeProvider } from '@emotion/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { screen, within } from '@testing-library/dom';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getInquiryRoomMemberHistory } from '../src/apis/inquiries/inquiryRooms.api';
import { InquiryMemberHistoryPanel } from '../src/pages/inquiries/InquiryMemberHistoryPanel';
import { theme } from '../src/styles/theme';
import type { GetInquiryRoomMemberHistoryResponse } from '../src/apis/inquiries/inquiryRooms.api';

vi.mock('../src/apis/inquiries/inquiryRooms.api', () => ({
  getInquiryRoomMemberHistory: vi.fn(),
}));

const ROOM_ID = 7;

const HISTORY: GetInquiryRoomMemberHistoryResponse = {
  member: {
    memberId: 1,
    nickname: '봄봄이',
    email: 'bom@bombom.news',
    provider: 'google',
    createdAt: '2026-01-02T09:00:00',
  },
  subscriptions: [
    {
      newsletterId: 10,
      newsletterName: '데일리 뉴스',
      subscribedAt: '2026-02-01T09:00:00',
    },
    {
      newsletterId: 11,
      newsletterName: null,
      subscribedAt: '2026-03-01T09:00:00',
    },
  ],
  recentArticles: [
    {
      articleId: 100,
      newsletterName: '데일리 뉴스',
      title: '오늘의 소식',
      arrivedAt: '2026-12-01T09:00:00',
    },
  ],
  previousInquiries: [
    {
      roomId: 3,
      categoryName: '결제',
      status: 'DONE',
      createdAt: '2026-11-01T09:00:00',
    },
    {
      roomId: 2,
      categoryName: null,
      status: 'ON_HOLD',
      createdAt: '2026-10-01T09:00:00',
    },
  ],
};

const clients: QueryClient[] = [];
const handleClose = vi.fn();
const handleSelectRoom = vi.fn();

const renderPanel = () => {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  clients.push(client);
  render(
    <ThemeProvider theme={theme}>
      <QueryClientProvider client={client}>
        <InquiryMemberHistoryPanel
          roomId={ROOM_ID}
          onClose={handleClose}
          onSelectRoom={handleSelectRoom}
        />
      </QueryClientProvider>
    </ThemeProvider>,
  );
};

beforeEach(() => {
  handleClose.mockReset();
  handleSelectRoom.mockReset();
  vi.mocked(getInquiryRoomMemberHistory).mockReset();
  vi.mocked(getInquiryRoomMemberHistory).mockResolvedValue(HISTORY);
});

afterEach(() => {
  cleanup();
  clients.splice(0).forEach((client) => client.clear());
});

describe('문의 회원 이력 패널', () => {
  it('회원이면 회원 정보와 구독·아티클·이전 문의를 보여준다', async () => {
    renderPanel();

    await screen.findByText('봄봄이');
    const panel = screen.getByRole('complementary', { name: '회원 이력' });
    expect(vi.mocked(getInquiryRoomMemberHistory)).toHaveBeenCalledWith(
      ROOM_ID,
    );
    expect(within(panel).getByText('봄봄이')).toBeTruthy();
    expect(within(panel).getByText('Google')).toBeTruthy();
    expect(within(panel).getAllByText('데일리 뉴스').length).toBeGreaterThan(0);
    expect(within(panel).getByText('오늘의 소식')).toBeTruthy();
    expect(within(panel).getByText('결제')).toBeTruthy();
    expect(within(panel).getByText('완료')).toBeTruthy();
    expect(within(panel).getByText('보류')).toBeTruthy();
  });

  it('이름을 찾지 못한 뉴스레터와 카테고리는 대시로 보여준다', async () => {
    renderPanel();

    await screen.findByText('봄봄이');
    expect(screen.getAllByText('-')).toHaveLength(2);
  });

  it('모르는 가입 경로는 서버 값을 그대로 보여준다', async () => {
    vi.mocked(getInquiryRoomMemberHistory).mockResolvedValue({
      ...HISTORY,
      member: { ...HISTORY.member!, provider: 'local' },
    });

    renderPanel();

    expect(await screen.findByText('local')).toBeTruthy();
  });

  it('탈퇴했거나 찾을 수 없는 회원이면 안내만 보여준다', async () => {
    vi.mocked(getInquiryRoomMemberHistory).mockResolvedValue({
      member: null,
      subscriptions: [],
      recentArticles: [],
      previousInquiries: [],
    });

    renderPanel();

    expect(
      await screen.findByText('탈퇴했거나 찾을 수 없는 회원입니다.'),
    ).toBeTruthy();
    expect(screen.queryByRole('button', { name: /이전 문의/ })).toBeNull();
  });

  it('조회에 실패하면 실패 안내를 보여준다', async () => {
    vi.mocked(getInquiryRoomMemberHistory).mockRejectedValue(
      new Error('서버 오류'),
    );

    renderPanel();

    expect(
      await screen.findByText('회원 이력을 불러오지 못했습니다.'),
    ).toBeTruthy();
  });

  it('이전 문의를 누르면 그 채팅방으로 옮긴다', async () => {
    renderPanel();

    fireEvent.click(await screen.findByRole('button', { name: /#3/ }));

    expect(handleSelectRoom).toHaveBeenCalledWith(3);
  });

  it('닫기 버튼을 누르면 패널을 닫는다', async () => {
    renderPanel();

    fireEvent.click(
      await screen.findByRole('button', { name: '회원 이력 닫기' }),
    );

    expect(handleClose).toHaveBeenCalled();
  });

  it('이전 문의를 회원 정보 바로 아래에 보여준다', async () => {
    renderPanel();

    await screen.findByText('봄봄이');
    const sectionTitles = screen
      .getAllByRole('button', { expanded: true })
      .map((button) => button.textContent);
    expect(sectionTitles).toEqual([
      '회원 정보',
      '이전 문의2',
      '구독 중인 뉴스레터2',
      '최근 받은 아티클1',
    ]);
  });

  it('목록이 비어 있으면 섹션마다 빈 안내를 보여준다', async () => {
    vi.mocked(getInquiryRoomMemberHistory).mockResolvedValue({
      ...HISTORY,
      subscriptions: [],
      recentArticles: [],
      previousInquiries: [],
    });

    renderPanel();

    expect(
      await screen.findByText('구독 중인 뉴스레터가 없습니다.'),
    ).toBeTruthy();
    expect(screen.getByText('받은 아티클이 없습니다.')).toBeTruthy();
    expect(screen.getByText('이전 문의가 없습니다.')).toBeTruthy();
  });

  it('섹션 제목을 누르면 내용을 접고 다시 누르면 펼친다', async () => {
    renderPanel();

    const toggle = await screen.findByRole('button', {
      name: /최근 받은 아티클/,
    });
    expect(toggle.getAttribute('aria-expanded')).toBe('true');

    fireEvent.click(toggle);
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(screen.queryByText('오늘의 소식')).toBeNull();

    fireEvent.click(toggle);
    expect(screen.getByText('오늘의 소식')).toBeTruthy();
  });
});

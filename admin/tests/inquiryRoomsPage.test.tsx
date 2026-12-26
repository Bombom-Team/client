import { ThemeProvider } from '@emotion/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { screen, waitFor } from '@testing-library/dom';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getInquiryCategories } from '../src/apis/inquiries/inquiryCategories.api';
import { getInquiryMessages } from '../src/apis/inquiries/inquiryMessages.api';
import {
  deleteInquiryRoom,
  getInquiryRoomDetail,
  getInquiryRoomMemberHistory,
  getInquiryRooms,
} from '../src/apis/inquiries/inquiryRooms.api';
import { getMe, getMembers } from '../src/apis/members/members.api';
import { Route } from '../src/routes/_admin/inquiries/rooms';
import { theme } from '../src/styles/theme';
import type { InquiryRoom, InquiryRoomDetail } from '../src/types/inquiry';
import type { ReactNode } from 'react';

vi.mock('../src/components/Layout', () => ({
  Layout: ({ children }: { children: ReactNode }) => <main>{children}</main>,
}));
vi.mock('../src/apis/inquiries/inquiryRooms.api', () => ({
  getInquiryRooms: vi.fn(),
  getInquiryRoomDetail: vi.fn(),
  patchInquiryRoomAssignee: vi.fn(),
  deleteInquiryRoomAssignee: vi.fn(),
  deleteInquiryRoom: vi.fn(),
  getInquiryRoomMemberHistory: vi.fn(),
  updateInquiryRoomStatus: vi.fn(),
  updateInquiryRoomCategory: vi.fn(),
}));
vi.mock('../src/apis/inquiries/inquiryMessages.api', () => ({
  getInquiryMessages: vi.fn(),
  sendInquiryMessage: vi.fn(),
  updateInquiryMessage: vi.fn(),
  deleteInquiryMessage: vi.fn(),
  uploadInquiryImages: vi.fn(),
}));
vi.mock('../src/apis/inquiries/inquiryCategories.api', () => ({
  getInquiryCategories: vi.fn(),
}));
vi.mock('../src/apis/members/members.api', () => ({
  getMembers: vi.fn(),
  getMe: vi.fn().mockResolvedValue({
    id: 99,
    email: 'me@bombom.news',
    nickname: '나',
    permissions: [],
  }),
}));

class NoopIntersectionObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() {
    return [];
  }
}
vi.stubGlobal('IntersectionObserver', NoopIntersectionObserver);

const ROOM_ID = 7;

const listRoom: InquiryRoom = {
  id: ROOM_ID,
  categoryId: 1,
  status: 'UNCONFIRMED',
  assigneeId: null,
  assigneeNickname: null,
  inquirerType: 'MEMBER',
  guestId: null,
  inquirerNickname: '봄봄이',
  inquirerEmail: 'bom@bombom.news',
  lastMessage: null,
  createdAt: '2026-11-01T09:00:00Z',
  closedAt: null,
};

const roomDetail: InquiryRoomDetail = {
  id: ROOM_ID,
  memberId: 1004,
  guestId: null,
  categoryId: 1,
  status: 'UNCONFIRMED',
  assigneeId: null,
  createdAt: '2026-11-01T09:00:00Z',
  closedAt: null,
};

const clients: QueryClient[] = [];

const renderPage = () => {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  clients.push(client);
  const Page = Route.options.component!;
  render(
    <ThemeProvider theme={theme}>
      <QueryClientProvider client={client}>
        <Page />
      </QueryClientProvider>
    </ThemeProvider>,
  );
};

beforeEach(() => {
  vi.mocked(getInquiryRooms).mockReset();
  vi.mocked(getInquiryRoomDetail).mockReset();
  vi.mocked(getInquiryMessages).mockReset();
  vi.mocked(getInquiryCategories).mockReset();
  vi.mocked(getMembers).mockReset();
  vi.mocked(getInquiryRoomMemberHistory).mockReset();
  vi.mocked(deleteInquiryRoom).mockReset();
  vi.mocked(getMe).mockResolvedValue({
    id: 99,
    email: 'me@bombom.news',
    nickname: '나',
    permissions: [],
  });

  vi.mocked(getInquiryRoomMemberHistory).mockResolvedValue({
    member: {
      memberId: 1004,
      nickname: '봄봄이',
      email: 'bom@bombom.news',
      provider: 'google',
      createdAt: '2026-01-02T09:00:00',
    },
    subscriptions: [],
    recentArticles: [],
    previousInquiries: [
      {
        roomId: 3,
        categoryName: '결제',
        status: 'DONE',
        createdAt: '2026-10-01T09:00:00',
      },
    ],
  });

  vi.mocked(getInquiryRoomDetail).mockResolvedValue(roomDetail);
  vi.mocked(getInquiryMessages).mockResolvedValue({
    messages: [],
    hasNext: false,
  });
  vi.mocked(getInquiryCategories).mockResolvedValue([
    { id: 1, name: '일반 문의' },
  ]);
  vi.mocked(getMembers).mockResolvedValue({
    content: [],
    number: 0,
    totalPages: 1,
    totalElements: 0,
    size: 100,
    first: true,
    last: true,
  } as Awaited<ReturnType<typeof getMembers>>);
});

afterEach(() => {
  vi.restoreAllMocks();
  cleanup();
  clients.splice(0).forEach((client) => client.clear());
});

const mockRoomsByStatus = () => {
  vi.mocked(getInquiryRooms).mockImplementation(async (params = {}) => {
    // 선택한 방은 미확인 상태다. 종료 탭으로 바꾸면 목록에서 빠진다.
    const content =
      params.statuses && !params.statuses.includes('UNCONFIRMED')
        ? []
        : [listRoom];
    return {
      content,
      number: 0,
      totalPages: 1,
      totalElements: content.length,
      size: params.size ?? 20,
      first: true,
      last: true,
    } as Awaited<ReturnType<typeof getInquiryRooms>>;
  });
};

describe('문의 채팅방 화면', () => {
  it('선택한 방이 필터에서 빠져도 상세의 문의자 정보를 유지한다', async () => {
    mockRoomsByStatus();

    renderPage();

    // 목록에서 방을 연다. 이름이 목록과 상세 두 곳에 보인다.
    fireEvent.click(await screen.findByText('봄봄이'));
    await waitFor(() =>
      expect(screen.getAllByText('봄봄이').length).toBeGreaterThan(1),
    );

    // 그 방이 없는 탭으로 바꾼다.
    fireEvent.click(screen.getByRole('tab', { name: /^종료/ }));
    await screen.findByText('해당 조건의 문의가 없습니다');

    // 상세는 열린 채로 닉네임을 유지해야 한다. 내부 ID 표기로 바뀌면 안 된다.
    expect(screen.getAllByText('봄봄이').length).toBeGreaterThan(0);
    expect(screen.queryByText(`회원 #${roomDetail.memberId}`)).toBeNull();
    // 이메일 복사 버튼도 그대로 있어야 한다.
    expect(screen.getByRole('button', { name: /복사하기/ })).toBeTruthy();
  });

  it('회원 이력은 기본으로 띄우지 않고, 채팅방의 프로필을 누르면 연다', async () => {
    mockRoomsByStatus();

    renderPage();

    fireEvent.click(await screen.findByText('봄봄이'));
    const profileButton = await screen.findByRole('button', {
      name: '봄봄이',
      expanded: false,
    });
    expect(
      screen.queryByRole('complementary', { name: '회원 이력' }),
    ).toBeNull();
    expect(vi.mocked(getInquiryRoomMemberHistory)).not.toHaveBeenCalled();

    fireEvent.click(profileButton);

    expect(
      await screen.findByRole('complementary', { name: '회원 이력' }),
    ).toBeTruthy();
    expect(vi.mocked(getInquiryRoomMemberHistory)).toHaveBeenCalledWith(
      ROOM_ID,
    );
  });

  it('회원 이력의 이전 문의를 누르면 그 채팅방을 열고 패널은 새 방 기준으로 유지한다', async () => {
    mockRoomsByStatus();
    // 방 3은 목록에 없는 같은 회원의 이전 문의다.
    vi.mocked(getInquiryRoomDetail).mockImplementation(async (roomId) =>
      roomId === 3 ? { ...roomDetail, id: 3, status: 'DONE' } : roomDetail,
    );

    renderPage();

    fireEvent.click(await screen.findByText('봄봄이'));
    fireEvent.click(
      await screen.findByRole('button', { name: '봄봄이', expanded: false }),
    );
    fireEvent.click(await screen.findByRole('button', { name: /#3/ }));

    // 목록 정보가 없는 방이라 이전 방의 닉네임 대신 상세 응답의 식별자로 보여준다.
    expect(
      await screen.findByRole('button', {
        name: `회원 #${roomDetail.memberId}`,
        expanded: true,
      }),
    ).toBeTruthy();
    expect(
      screen.getByRole('complementary', { name: '회원 이력' }),
    ).toBeTruthy();
    await waitFor(() =>
      expect(vi.mocked(getInquiryRoomMemberHistory)).toHaveBeenCalledWith(3),
    );
  });

  it('프로필을 다시 누르면 회원 이력을 닫는다', async () => {
    mockRoomsByStatus();

    renderPage();

    fireEvent.click(await screen.findByText('봄봄이'));
    const profileButton = await screen.findByRole('button', {
      name: '봄봄이',
      expanded: false,
    });
    fireEvent.click(profileButton);
    await screen.findByRole('complementary', { name: '회원 이력' });

    fireEvent.click(profileButton);

    expect(profileButton.getAttribute('aria-expanded')).toBe('false');
    expect(
      screen.queryByRole('complementary', { name: '회원 이력' }),
    ).toBeNull();
  });

  it('비회원 방에는 회원 이력을 여는 프로필 버튼이 없다', async () => {
    const guestRoom: InquiryRoom = {
      ...listRoom,
      inquirerType: 'GUEST',
      guestId: 'guest-1234567890',
      inquirerNickname: null,
      inquirerEmail: null,
    };
    vi.mocked(getInquiryRooms).mockResolvedValue({
      content: [guestRoom],
      number: 0,
      totalPages: 1,
      totalElements: 1,
      size: 20,
      first: true,
      last: true,
    } as Awaited<ReturnType<typeof getInquiryRooms>>);
    vi.mocked(getInquiryRoomDetail).mockResolvedValue({
      ...roomDetail,
      memberId: null,
      guestId: 'guest-1234567890',
    });

    renderPage();

    fireEvent.click(await screen.findByText('비회원 (guest-12)'));
    await waitFor(() =>
      expect(screen.getAllByText('비회원 (guest-12)').length).toBeGreaterThan(
        1,
      ),
    );
    expect(
      screen.queryByRole('button', {
        name: '비회원 (guest-12)',
        expanded: false,
      }),
    ).toBeNull();
  });

  it('방을 지우면 지운 방의 회원 이력은 다시 조회하지 않는다', async () => {
    mockRoomsByStatus();
    vi.mocked(getMe).mockResolvedValue({
      id: 99,
      email: 'me@bombom.news',
      nickname: '나',
      permissions: ['INQUIRY_SUPER_PERMISSION'],
    });
    vi.mocked(deleteInquiryRoom).mockResolvedValue(undefined);
    vi.spyOn(window, 'confirm').mockReturnValue(true);

    renderPage();

    fireEvent.click(await screen.findByText('봄봄이'));
    fireEvent.click(
      await screen.findByRole('button', { name: '봄봄이', expanded: false }),
    );
    await screen.findByRole('button', { name: /#3/ });
    const roomListCalls = vi.mocked(getInquiryRooms).mock.calls.length;

    fireEvent.click(await screen.findByRole('button', { name: '채팅방 삭제' }));

    // 목록이 다시 조회될 때까지 기다린다. 무효화가 끝났다는 뜻이다.
    await waitFor(() =>
      expect(vi.mocked(getInquiryRooms).mock.calls.length).toBeGreaterThan(
        roomListCalls,
      ),
    );
    expect(vi.mocked(getInquiryRoomMemberHistory)).toHaveBeenCalledTimes(1);
  });
});

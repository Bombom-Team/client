import { ThemeProvider } from '@emotion/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { screen, waitFor } from '@testing-library/dom';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { Suspense } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getMe, getMembers } from '../src/apis/members/members.api';
import {
  deletePermissionMember,
  getPermissionMembers,
  putPermissionMember,
} from '../src/apis/permissions/permissions.api';
import { InquiryPermissionManager } from '../src/pages/inquiries/InquiryPermissionManager';
import { theme } from '../src/styles/theme';

vi.mock('../src/apis/members/members.api', () => ({
  getMembers: vi.fn(),
  getMe: vi.fn(),
}));
vi.mock('../src/apis/permissions/permissions.api', () => ({
  getPermissionMembers: vi.fn(),
  putPermissionMember: vi.fn(),
  deletePermissionMember: vi.fn(),
}));

const ME_ID = 1;
const OTHER_HOLDER_ID = 2;
const CANDIDATE_ID = 3;

const clients: QueryClient[] = [];

const renderManager = () => {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  clients.push(client);
  render(
    <ThemeProvider theme={theme}>
      <QueryClientProvider client={client}>
        <Suspense fallback={<div>로딩 중</div>}>
          <InquiryPermissionManager />
        </Suspense>
      </QueryClientProvider>
    </ThemeProvider>,
  );
};

const mockMe = (permissions: string[]) =>
  vi.mocked(getMe).mockResolvedValue({
    id: ME_ID,
    email: 'me@bombom.news',
    nickname: '나',
    permissions,
  } as Awaited<ReturnType<typeof getMe>>);

beforeEach(() => {
  vi.mocked(getMembers).mockReset();
  vi.mocked(getMembers).mockResolvedValue({
    content: [
      { id: ME_ID, nickname: '나', email: 'me@bombom.news', role: 'ADMIN' },
      {
        id: OTHER_HOLDER_ID,
        nickname: '보유자',
        email: 'holder@bombom.news',
        role: 'ADMIN',
      },
      {
        id: CANDIDATE_ID,
        nickname: '후보',
        email: 'candidate@bombom.news',
        role: 'ADMIN',
      },
    ],
    number: 0,
    totalPages: 1,
    totalElements: 3,
    size: 100,
    first: true,
    last: true,
  } as Awaited<ReturnType<typeof getMembers>>);
  vi.mocked(getMe).mockReset();
  mockMe(['INQUIRY_SUPER_PERMISSION']);
  vi.mocked(getPermissionMembers).mockReset();
  vi.mocked(getPermissionMembers).mockResolvedValue([
    { memberId: ME_ID, nickname: '나', email: 'me@bombom.news' },
    {
      memberId: OTHER_HOLDER_ID,
      nickname: '보유자',
      email: 'holder@bombom.news',
    },
  ]);
  vi.mocked(putPermissionMember).mockReset();
  vi.mocked(putPermissionMember).mockResolvedValue(undefined);
  vi.mocked(deletePermissionMember).mockReset();
  vi.mocked(deletePermissionMember).mockResolvedValue(undefined);
});

afterEach(() => {
  vi.restoreAllMocks();
  cleanup();
  clients.splice(0).forEach((client) => client.clear());
});

describe('문의 최고 관리자 권한 관리', () => {
  it('권한이 없으면 보유자 목록만 보여주고 부여·회수는 할 수 없다', async () => {
    mockMe([]);

    renderManager();

    // 내 정보가 화면에 반영된 뒤에 확인한다. 불러오는 중에도 버튼은 숨겨져 있기 때문이다.
    await screen.findByText(/권한을 가진 운영자만 부여·회수할 수 있습니다/);
    expect(screen.queryByRole('button', { name: '권한 부여' })).toBeNull();
    expect(screen.queryByRole('button', { name: '회수' })).toBeNull();
  });

  it('부여할 운영자 목록에는 이미 권한을 가진 운영자를 빼고 보여준다', async () => {
    renderManager();

    const select = await screen.findByRole<HTMLSelectElement>('combobox', {
      name: '권한을 부여할 운영자',
    });
    const optionValues = Array.from(select.options).map(
      (option) => option.value,
    );
    expect(optionValues).toEqual(['', String(CANDIDATE_ID)]);
  });

  it('운영자를 골라 부여하면 그 운영자에게 권한 부여 요청을 보내고 목록을 다시 조회한다', async () => {
    renderManager();

    fireEvent.change(
      await screen.findByRole('combobox', { name: '권한을 부여할 운영자' }),
      { target: { value: String(CANDIDATE_ID) } },
    );
    fireEvent.click(screen.getByRole('button', { name: '권한 부여' }));

    await waitFor(() =>
      expect(vi.mocked(putPermissionMember).mock.calls[0]?.[0]).toEqual({
        permission: 'INQUIRY_SUPER_PERMISSION',
        memberId: CANDIDATE_ID,
      }),
    );
    await waitFor(() =>
      expect(vi.mocked(getPermissionMembers)).toHaveBeenCalledTimes(2),
    );
  });

  it('확인 후 회수하면 그 운영자의 권한 회수 요청을 보낸다', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);

    renderManager();

    // 회수 버튼은 내 권한을 확인한 뒤에 뜬다. 보유자 순서대로 있고 두 번째가 다른 보유자다.
    fireEvent.click(
      (await screen.findAllByRole('button', { name: '회수' }))[1],
    );

    await waitFor(() =>
      expect(vi.mocked(deletePermissionMember).mock.calls[0]?.[0]).toEqual({
        permission: 'INQUIRY_SUPER_PERMISSION',
        memberId: OTHER_HOLDER_ID,
      }),
    );
  });

  it('내 권한을 회수하면 내 정보를 다시 조회해 부여·회수 버튼을 숨긴다', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);

    renderManager();

    // 첫 번째 회수 버튼이 내 행이다. 회수 뒤에는 내 정보와 보유자 목록이 바뀐다.
    const [myRevokeButton] = await screen.findAllByRole('button', {
      name: '회수',
    });
    mockMe([]);
    vi.mocked(getPermissionMembers).mockResolvedValue([
      {
        memberId: OTHER_HOLDER_ID,
        nickname: '보유자',
        email: 'holder@bombom.news',
      },
    ]);
    fireEvent.click(myRevokeButton);

    await screen.findByText(/권한을 가진 운영자만 부여·회수할 수 있습니다/);
    expect(vi.mocked(deletePermissionMember).mock.calls[0]?.[0]).toEqual({
      permission: 'INQUIRY_SUPER_PERMISSION',
      memberId: ME_ID,
    });
    expect(screen.queryByRole('button', { name: '회수' })).toBeNull();
    expect(screen.queryByRole('button', { name: '권한 부여' })).toBeNull();
  });

  it('내 정보를 받기 전에는 권한이 없다는 안내를 띄우지 않는다', async () => {
    vi.mocked(getMe).mockReturnValue(new Promise(() => {}));

    renderManager();

    await screen.findByText('보유자');
    expect(
      screen.queryByText(/권한을 가진 운영자만 부여·회수할 수 있습니다/),
    ).toBeNull();
  });

  it('응답 전에 화면을 떠나도 회수에 실패하면 알린다', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    const alertSpy = vi.spyOn(window, 'alert').mockImplementation(() => {});
    let rejectRevoke: (error: Error) => void = () => {};
    vi.mocked(deletePermissionMember).mockReturnValue(
      new Promise((_, reject) => {
        rejectRevoke = reject;
      }),
    );

    renderManager();

    fireEvent.click(
      (await screen.findAllByRole('button', { name: '회수' }))[1],
    );
    await waitFor(() =>
      expect(vi.mocked(deletePermissionMember)).toHaveBeenCalled(),
    );

    cleanup();
    rejectRevoke(new Error('권한이 없습니다.'));

    await waitFor(() =>
      expect(alertSpy).toHaveBeenCalledWith('권한 회수 실패: 권한이 없습니다.'),
    );
  });

  it('마지막 보유자면 회수할 수 없다', async () => {
    vi.mocked(getPermissionMembers).mockResolvedValue([
      { memberId: ME_ID, nickname: '나', email: 'me@bombom.news' },
    ]);

    renderManager();

    const revokeButton = await screen.findByRole<HTMLButtonElement>('button', {
      name: '회수',
    });
    expect(revokeButton.disabled).toBe(true);
  });

  it('회수에 실패하면 서버 문구를 알린다', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    const alertSpy = vi.spyOn(window, 'alert').mockImplementation(() => {});
    vi.mocked(deletePermissionMember).mockRejectedValue(
      new Error('마지막 권한 보유자의 권한은 회수할 수 없습니다.'),
    );

    renderManager();

    fireEvent.click(
      (await screen.findAllByRole('button', { name: '회수' }))[1],
    );

    await waitFor(() =>
      expect(alertSpy).toHaveBeenCalledWith(
        '권한 회수 실패: 마지막 권한 보유자의 권한은 회수할 수 없습니다.',
      ),
    );
  });
});

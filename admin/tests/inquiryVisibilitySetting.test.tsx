import { ThemeProvider } from '@emotion/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { screen, waitFor } from '@testing-library/dom';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { Suspense } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  getInquirySettings,
  patchInquirySettings,
} from '../src/apis/inquiries/inquirySettings.api';
import { InquiryVisibilitySetting } from '../src/pages/inquiries/InquiryVisibilitySetting';
import { theme } from '../src/styles/theme';

vi.mock('../src/apis/inquiries/inquirySettings.api', () => ({
  getInquirySettings: vi.fn(),
  patchInquirySettings: vi.fn(),
}));

const clients: QueryClient[] = [];

const renderSetting = () => {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  clients.push(client);
  render(
    <ThemeProvider theme={theme}>
      <QueryClientProvider client={client}>
        <Suspense fallback={<div>로딩 중</div>}>
          <InquiryVisibilitySetting />
        </Suspense>
      </QueryClientProvider>
    </ThemeProvider>,
  );
};

const getMonthsInput = async () =>
  (await screen.findByLabelText('최근')) as HTMLInputElement;

beforeEach(() => {
  vi.mocked(getInquirySettings).mockReset();
  vi.mocked(getInquirySettings).mockResolvedValue({ visibleMonths: 6 });
  vi.mocked(patchInquirySettings).mockReset();
  vi.mocked(patchInquirySettings).mockResolvedValue(undefined);
  vi.spyOn(window, 'alert').mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
  cleanup();
  clients.splice(0).forEach((client) => client.clear());
});

describe('고객 문의 노출 기간 설정', () => {
  it('저장된 노출 기간을 입력창에 채운다', async () => {
    renderSetting();

    expect((await getMonthsInput()).value).toBe('6');
  });

  it('값이 그대로면 저장할 수 없다', async () => {
    renderSetting();

    await getMonthsInput();
    expect(
      (screen.getByRole('button', { name: '저장' }) as HTMLButtonElement)
        .disabled,
    ).toBe(true);
  });

  it('기간을 바꿔 저장하면 바꾼 개월 수로 변경 요청을 보낸다', async () => {
    renderSetting();

    fireEvent.change(await getMonthsInput(), { target: { value: '3' } });
    fireEvent.click(screen.getByRole('button', { name: '저장' }));

    await waitFor(() =>
      expect(vi.mocked(patchInquirySettings).mock.calls[0]?.[0]).toEqual({
        visibleMonths: 3,
      }),
    );
  });

  it('1개월 미만이나 정수가 아닌 값이면 안내하고 저장할 수 없다', async () => {
    renderSetting();

    const input = await getMonthsInput();
    for (const value of ['0', '1.5', '']) {
      fireEvent.change(input, { target: { value } });

      expect(screen.getByRole('alert').textContent).toContain('1개월 이상');
      expect(
        (screen.getByRole('button', { name: '저장' }) as HTMLButtonElement)
          .disabled,
      ).toBe(true);
    }
  });
});

import { fetcher } from '@bombom/shared/apis';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useState } from 'react';
import type { NewsletterTranslation } from '../src/types/translation';
import { screen } from '@testing-library/dom';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { ThemeProvider } from '@emotion/react';
import { theme } from '../src/styles/theme';
import TranslationEditor from '../src/components/TranslationEditor';

vi.mock('@bombom/shared/apis', () => ({ fetcher: { get: vi.fn() } }));
afterEach(cleanup);

function renderEditor(languages: { code: string; label: string }[]) {
  vi.mocked(fetcher.get).mockResolvedValue(languages);
  const onChange = vi.fn();
  function Editor() {
    const [rows, setRows] = useState<NewsletterTranslation[]>([]);
    return (
      <TranslationEditor
        rows={rows}
        fields={['name', 'description']}
        labels={['이름', '설명']}
        onChange={(next) => {
          setRows(next);
          onChange(next);
        }}
      />
    );
  }
  render(
    <QueryClientProvider client={new QueryClient()}>
      <ThemeProvider theme={theme}>
        <Editor />
      </ThemeProvider>
    </QueryClientProvider>,
  );
  return onChange;
}

it('마지막 언어를 선택해 추가하면 선택과 추가가 잠기고 삭제하면 다시 선택할 수 있다', async () => {
  renderEditor([{ code: 'en', label: '영어' }]);
  const select = await screen.findByRole<HTMLSelectElement>('combobox');
  const add = screen.getByRole<HTMLButtonElement>('button', {
    name: '언어 추가',
  });
  expect(add.disabled).toBe(true);
  fireEvent.change(select, { target: { value: 'en' } });
  fireEvent.click(add);
  expect(select.disabled).toBe(true);
  expect(add.disabled).toBe(true);
  fireEvent.click(screen.getByRole('button', { name: '이 언어 삭제' }));
  expect(select.disabled).toBe(false);
  expect(add.disabled).toBe(true);
  expect(screen.getByRole('option', { name: '영어' })).toBeTruthy();
});

it('언어가 여러 개면 선택한 코드를 추가한다', async () => {
  const onChange = renderEditor([
    { code: 'en', label: '영어' },
    { code: 'ja', label: '일본어' },
  ]);
  fireEvent.change(await screen.findByRole('combobox'), {
    target: { value: 'ja' },
  });
  fireEvent.click(screen.getByRole('button', { name: '언어 추가' }));
  expect(onChange).toHaveBeenCalledWith([{ language: 'ja' }]);
});

import { ThemeProvider } from '@emotion/react';
import { screen } from '@testing-library/dom';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import PublicationCountryField from '../src/pages/newsletters/PublicationCountryField';
import { getPublicationCountryName } from '../src/pages/newsletters/publicationCountries';
import { theme } from '../src/styles/theme';

afterEach(cleanup);

describe('발행 국가', () => {
  it('지원 국가를 한글로 표시하고 선택한 국가 코드를 전달한다', () => {
    const onChange = vi.fn();
    render(
      <ThemeProvider theme={theme}>
        <PublicationCountryField
          value="KR"
          onChange={(e) => onChange(e.target.value)}
        />
      </ThemeProvider>,
    );
    const field = screen.getByRole('combobox', { name: /발행 국가/ });
    expect(
      screen.getAllByRole('option').map((option) => option.textContent),
    ).toEqual([
      '대한민국',
      '미국',
      '영국',
      '일본',
      '중국',
      '캐나다',
      '호주',
      '독일',
      '프랑스',
    ]);
    expect(screen.getByText(/클라이언트에 국가명과 국기/)).toBeTruthy();
    fireEvent.change(field, { target: { value: 'GB' } });
    expect(onChange).toHaveBeenCalledWith('GB');
    expect(getPublicationCountryName('GB')).toBe('영국');
  });

  it('지원 목록에 없는 기존 국가는 변경 전까지 유지한다', () => {
    render(
      <ThemeProvider theme={theme}>
        <PublicationCountryField value="IM" onChange={vi.fn()} />
      </ThemeProvider>,
    );
    const field = screen.getByRole<HTMLSelectElement>('combobox');
    expect(field.value).toBe('IM');
    expect(field.selectedOptions[0]?.disabled).toBe(true);
    expect(getPublicationCountryName('IM')).toBe('IM');
  });
});

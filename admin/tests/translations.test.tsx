import { describe, expect, it } from 'vitest';
import { newsletterFields, translationChanges } from '../src/types/translation';

describe('뉴스레터 번역 저장', () => {
  const en = { language: 'en', name: 'Weekly', description: 'News' };
  it('새 언어의 빈 필드와 변경하지 않은 언어를 생략한다', () => {
    expect(
      translationChanges(
        [en],
        [
          en,
          { language: 'ja', name: '週刊', description: ' ' },
          { language: 'fr' },
        ],
        newsletterFields,
      ),
    ).toEqual([{ language: 'ja', name: '週刊' }]);
  });
  it('지운 필드만 null로 보낸다', () => {
    expect(
      translationChanges([en], [{ ...en, description: ' ' }], newsletterFields),
    ).toEqual([{ language: 'en', description: null }]);
  });
  it('삭제한 언어의 저장된 필드를 모두 지운다', () => {
    expect(translationChanges([en], [], newsletterFields)).toEqual([
      { language: 'en', name: null, description: null },
    ]);
  });
});

import { getNoticePreview } from './getNoticePreview';

const createDoc = (content: unknown[]) =>
  JSON.stringify({ type: 'doc', content });

describe('getNoticePreview', () => {
  it('Tiptap 문서면 문단 텍스트를 공백 하나로 이어 반환한다', () => {
    const content = createDoc([
      {
        type: 'paragraph',
        content: [
          { type: 'text', text: '점검 시간에도 ' },
          { type: 'text', text: '뉴스레터는', marks: [{ type: 'bold' }] },
          { type: 'text', text: ' 받을 수 있어요.' },
        ],
      },
      { type: 'heading', content: [{ type: 'text', text: '점검 일정' }] },
      {
        type: 'bulletList',
        content: [
          {
            type: 'listItem',
            content: [
              {
                type: 'paragraph',
                content: [{ type: 'text', text: '12월 10일 02:00' }],
              },
            ],
          },
        ],
      },
    ]);

    expect(getNoticePreview(content)).toBe(
      '점검 시간에도 뉴스레터는 받을 수 있어요. 점검 일정 12월 10일 02:00',
    );
  });

  it('줄바꿈과 이미지는 건너뛰고 텍스트만 남긴다', () => {
    const content = createDoc([
      {
        type: 'paragraph',
        content: [
          { type: 'text', text: '첫 줄' },
          { type: 'hardBreak' },
          { type: 'text', text: '둘째 줄' },
        ],
      },
      { type: 'image', attrs: { src: 'https://example.com/a.png' } },
      { type: 'paragraph' },
    ]);

    expect(getNoticePreview(content)).toBe('첫 줄 둘째 줄');
  });

  it('기존 평문 공지면 줄바꿈을 공백으로 바꿔 반환한다', () => {
    expect(getNoticePreview('안내드립니다.\n\n  자세한 내용은')).toBe(
      '안내드립니다. 자세한 내용은',
    );
  });

  it('최대 길이를 넘으면 잘라서 반환한다', () => {
    const content = createDoc([
      {
        type: 'paragraph',
        content: [{ type: 'text', text: '가'.repeat(300) }],
      },
    ]);

    expect(getNoticePreview(content)).toHaveLength(150);
  });

  it('최대 길이 경계에 이모지가 있으면 이모지를 자르지 않는다', () => {
    const content = createDoc([
      {
        type: 'paragraph',
        content: [{ type: 'text', text: `${'가'.repeat(149)}😀나` }],
      },
    ]);

    expect(getNoticePreview(content)).toBe(`${'가'.repeat(149)}😀`);
  });
});

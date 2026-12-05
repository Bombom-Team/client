import { Editor } from '@tiptap/core';
import { expect, it } from 'vitest';
import { noticeExtensions } from '../src/pages/notices/noticeExtensions';

it('번역 본문을 편집한 뒤 저장해도 기존 링크와 밑줄을 유지한다', () => {
  const editor = new Editor({
    extensions: noticeExtensions({ editable: true }),
    content: '<p><a href="https://example.com"><u>Event</u></a></p>',
  });
  try {
    editor.commands.insertContentAt(3, 'X');
    expect(editor.getJSON().content?.[0].content?.[0]).toMatchObject({
      text: 'EvXent',
      marks: expect.arrayContaining([
        expect.objectContaining({
          type: 'link',
          attrs: expect.objectContaining({ href: 'https://example.com' }),
        }),
        expect.objectContaining({ type: 'underline' }),
      ]),
    });
  } finally {
    editor.destroy();
  }
});

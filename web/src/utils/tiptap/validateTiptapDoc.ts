// web/scripts/prerender.ts(webpack 빌드)에서도 import합니다. `@/` alias import와 브라우저 전용 API를 쓰지 않습니다.
import type { TiptapDoc } from './types';

export const validateTiptapDoc = (content: string): TiptapDoc => {
  const parsedContent = JSON.parse(content) as unknown;

  if (
    !parsedContent ||
    typeof parsedContent !== 'object' ||
    (parsedContent as TiptapDoc).type !== 'doc' ||
    !Array.isArray((parsedContent as TiptapDoc).content)
  ) {
    throw new Error('유효한 Tiptap 문서가 아닙니다.');
  }

  return parsedContent as TiptapDoc;
};

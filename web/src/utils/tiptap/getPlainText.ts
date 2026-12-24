// web/scripts/prerender.ts(webpack 빌드)에서도 import합니다. `@/` alias import와 브라우저 전용 API를 쓰지 않습니다.
import { validateTiptapDoc } from './validateTiptapDoc';
import type { TiptapNode } from './types';

const collectNodeText = (node: TiptapNode): string => {
  if (node.text) return node.text;
  if (node.type === 'hardBreak') return ' ';

  const childText = (node.content ?? []).map(collectNodeText).join('');
  // text가 아닌 노드는 문단·목록 같은 블록이므로 다음 블록과 붙지 않게 공백을 둡니다.
  return `${childText} `;
};

export const getPlainText = (content: string) => {
  const doc = validateTiptapDoc(content);

  return doc.content.map(collectNodeText).join('').replace(/\s+/g, ' ').trim();
};

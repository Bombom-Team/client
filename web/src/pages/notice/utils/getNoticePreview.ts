import { validateTiptapDoc } from '@/utils/tiptap/validateTiptapDoc';
import type { TiptapNode } from '@/utils/tiptap/types';

const PREVIEW_MAX_LENGTH = 150;

// 글자가 이어지는 블록. 이 안의 text 노드는 붙이고, 블록끼리는 공백으로 나눈다
const INLINE_CONTAINER_TYPES = new Set([
  'paragraph',
  'heading',
  'caption',
  'codeBlock',
]);

const collectText = (node: TiptapNode): string => {
  if (node.type === 'text') return node.text ?? '';
  if (node.type === 'hardBreak') return ' ';

  const separator = INLINE_CONTAINER_TYPES.has(node.type ?? '') ? '' : ' ';
  return (node.content ?? []).map(collectText).join(separator);
};

const readText = (content: string) => {
  try {
    return collectText(validateTiptapDoc(content));
  } catch {
    // 기존 평문 공지
    return content;
  }
};

// 이모지가 반쪽으로 잘리지 않도록 코드 포인트 단위로 자른다
export const getNoticePreview = (content: string) =>
  Array.from(readText(content).replace(/\s+/g, ' ').trim())
    .slice(0, PREVIEW_MAX_LENGTH)
    .join('');

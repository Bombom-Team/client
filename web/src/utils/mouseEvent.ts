import type { MouseEvent } from 'react';

/**
 * 새 탭·새 창 열기처럼 수정 키를 누른 클릭인지 확인한다. 이런 클릭은 링크 기본 동작에 맡긴다.
 */
export const isModifiedClick = (event: MouseEvent) =>
  event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;

import { useDevice, isAndroid, isIOS, isWebView } from '@bombom/shared/ui-web';
import { useCallback, useEffect, useRef } from 'react';
import type { FloatingToolbarMode } from '../FloatingToolbar/FloatingToolbar.types';
import type { Position } from '@/types/position';
import type { RefObject } from 'react';

const TOOLBAR_HEIGHT = 40;

/**
 * 본문 안에 비어 있지 않은 선택이 있으면 그 범위를 돌려준다.
 */
const getContentSelectionRange = (contentEl: HTMLElement) => {
  const selection = window.getSelection();
  if (!selection || selection.isCollapsed || selection.rangeCount === 0) {
    return null;
  }

  const range = selection.getRangeAt(0);
  if (!contentEl.contains(range.commonAncestorContainer)) return null;

  return range;
};

const isSameRange = (a: Range, b: Range) =>
  a.compareBoundaryPoints(Range.START_TO_START, b) === 0 &&
  a.compareBoundaryPoints(Range.END_TO_END, b) === 0;

interface UseFloatingToolbarSelectionParams {
  contentRef: RefObject<HTMLDivElement | null>;
  onShow: (params: { position: Position; mode: FloatingToolbarMode }) => void;
  onHide: () => void;
}

export const useFloatingToolbarSelection = ({
  contentRef,
  onShow,
  onHide,
}: UseFloatingToolbarSelectionParams) => {
  const device = useDevice();
  const activeSelectionRangeRef = useRef<Range>(null);
  const activeHighlightIdRef = useRef<number>(null);
  const selectionChangeStart = useRef(false);
  const selectionFrameRef = useRef<number>(null);

  const isPC = device === 'pc';

  const openToolbarFromSelection = useCallback(
    (selection: Selection) => {
      const range = selection.getRangeAt(0);

      const rect = range.getBoundingClientRect();

      onShow({
        position: {
          x: rect.left + rect.width / 2,
          y: isPC ? rect.top : rect.bottom + TOOLBAR_HEIGHT,
        },
        mode: 'new',
      });
      activeHighlightIdRef.current = null;
      // 선택이 바뀌거나 접혀도 저장한 범위가 따라 바뀌지 않도록 복제해 둔다.
      activeSelectionRangeRef.current = range.cloneRange();
    },
    [isPC, onShow],
  );

  const openToolbarFromHighlight = useCallback(
    (target: HTMLElement) => {
      const id = target.dataset.highlightId;
      if (!id) return;

      const rect = target.getBoundingClientRect();

      onShow({
        position: {
          x: rect.left + rect.width / 2,
          y: isPC ? rect.top : rect.bottom + TOOLBAR_HEIGHT,
        },
        mode: 'existing',
      });
      activeHighlightIdRef.current = Number(id);
      activeSelectionRangeRef.current = null;
    },
    [isPC, onShow],
  );

  const handleHighlightClick = useCallback(
    (e: PointerEvent | MouseEvent) => {
      const target = e.target as HTMLElement;

      if (target.tagName === 'MARK') {
        openToolbarFromHighlight(target);
        return;
      }

      onHide();
    },
    [openToolbarFromHighlight, onHide],
  );

  const handleSelectionComplete = useCallback(
    (e: Event) => {
      e.preventDefault();
      e.stopPropagation();

      const selection = window.getSelection();
      if (
        selection &&
        !selection.isCollapsed &&
        selection.rangeCount > 0 &&
        selectionChangeStart.current
      ) {
        selectionChangeStart.current = false;
        openToolbarFromSelection(selection);
        return;
      }
    },
    [openToolbarFromSelection],
  );

  const handleSelectionChangeStart = useCallback(() => {
    selectionChangeStart.current = true;
  }, []);

  const handleSelectionClear = useCallback(() => {
    const selection = window.getSelection();
    if (selection && selection.isCollapsed) {
      onHide();
    }
  }, [onHide]);

  const handleHighlightClickOrSelection = useCallback(
    (e: PointerEvent | MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();

      const target = e.target as HTMLElement;

      if (target.tagName === 'MARK') {
        openToolbarFromHighlight(target);
        return;
      }

      const selection = window.getSelection();
      if (selection && !selection.isCollapsed && selection.rangeCount > 0) {
        openToolbarFromSelection(selection);
        return;
      }

      onHide();
    },
    [onHide, openToolbarFromHighlight, openToolbarFromSelection],
  );

  /**
   * iOS에서 손잡이로 선택을 늘리면 pointerup 없이 selectionchange만 온다.
   * 늘어난 선택으로 저장 범위와 툴바 위치를 갱신하고,
   * 툴바 버튼을 탭해 선택이 접힐 때는 마지막 선택을 그대로 둔다.
   */
  const handleIOSSelectionChange = useCallback(() => {
    if (selectionFrameRef.current !== null) return;

    selectionFrameRef.current = requestAnimationFrame(() => {
      selectionFrameRef.current = null;

      const contentEl = contentRef.current;
      if (!contentEl) return;

      const range = getContentSelectionRange(contentEl);
      if (!range) return;

      const savedRange = activeSelectionRangeRef.current;
      if (savedRange && isSameRange(savedRange, range)) return;

      const selection = window.getSelection();
      if (selection) openToolbarFromSelection(selection);
    });
  }, [contentRef, openToolbarFromSelection]);

  /**
   * 형광펜으로 칠할 범위. 지금 본문에 보이는 선택을 우선 쓰고,
   * 선택이 접혔으면 마지막으로 저장한 범위를 쓴다.
   */
  const getSelectionRange = useCallback(() => {
    const contentEl = contentRef.current;
    const liveRange = contentEl && getContentSelectionRange(contentEl);
    if (liveRange) return liveRange.cloneRange();

    return activeSelectionRangeRef.current;
  }, [contentRef]);

  useEffect(() => {
    const contentEl = contentRef.current;
    if (!contentEl) return;

    if (isIOS()) {
      contentEl.addEventListener('pointerup', handleHighlightClickOrSelection);
      document.addEventListener('selectionchange', handleIOSSelectionChange);
    } else if (isAndroid()) {
      contentEl.addEventListener('pointercancel', handleSelectionChangeStart);
      contentEl.addEventListener('contextmenu', handleSelectionComplete);
      contentEl.addEventListener('click', handleHighlightClick);
    } else if (!isWebView()) {
      contentEl.addEventListener('mouseup', handleHighlightClickOrSelection);
      document.addEventListener('selectionchange', handleSelectionClear);
    }

    return () => {
      if (!contentEl) return;

      if (isIOS()) {
        contentEl.removeEventListener(
          'pointerup',
          handleHighlightClickOrSelection,
        );
        document.removeEventListener(
          'selectionchange',
          handleIOSSelectionChange,
        );
        if (selectionFrameRef.current !== null) {
          cancelAnimationFrame(selectionFrameRef.current);
          selectionFrameRef.current = null;
        }
      } else if (isAndroid()) {
        contentEl.removeEventListener(
          'pointercancel',
          handleSelectionChangeStart,
        );
        contentEl.removeEventListener('contextmenu', handleSelectionComplete);
        contentEl.removeEventListener('click', handleHighlightClick);
      } else if (!isWebView()) {
        contentEl.removeEventListener(
          'mouseup',
          handleHighlightClickOrSelection,
        );
        document.removeEventListener('selectionchange', handleSelectionClear);
      }
    };
  }, [
    contentRef,
    handleHighlightClick,
    handleHighlightClickOrSelection,
    handleIOSSelectionChange,
    handleSelectionChangeStart,
    handleSelectionClear,
    handleSelectionComplete,
  ]);

  return {
    getSelectionRange,
    activeHighlightId: activeHighlightIdRef.current,
  };
};

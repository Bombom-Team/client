import { toast } from '@bombom/shared/ui-web';
import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import GuideArticleContent from './GuideArticleContent';
import { trackPostHogEvent } from '@/libs/posthog/posthog';
import { useReadingSession } from '@/libs/posthog/useReadingSession';
import { useFloatingToolbarSelection } from '@/pages/detail/components/ArticleBody/useFloatingToolbarSelection';
import FloatingToolbar from '@/pages/detail/components/FloatingToolbar/FloatingToolbar';
import MemoPanel from '@/pages/detail/components/MemoPanel/MemoPanel';
import { useArticleContentFontScale } from '@/pages/detail/hooks/useArticleContentFontScale';
import { useFloatingToolbarState } from '@/pages/detail/hooks/useFloatingToolbarState';
import { useHighlightHoverEffect } from '@/pages/detail/hooks/useHighlightHoverEffect';
import { useMemoPanel } from '@/pages/detail/hooks/useMemoPanel';
import {
  restoreHighlightAll,
  saveSelection,
} from '@/pages/detail/utils/highlight';
import { useLocalHighlightData } from '@/pages/guide-detail/hooks/useLocalHighlightData';
import type { ArticleFontSizePercentage } from '@/pages/detail/constants/articleFontSize';

interface ArticleBodyProps {
  articleId: number;
  isRead?: boolean;
  fontSizePercentage: ArticleFontSizePercentage;
}

const GuideArticleBody = ({
  articleId,
  isRead = false,
  fontSizePercentage,
}: ArticleBodyProps) => {
  const { t } = useTranslation();
  const contentRef = useRef<HTMLDivElement>(null);
  useReadingSession(contentRef, articleId, 'guide', isRead);
  const previousFontSizePercentageRef = useRef(fontSizePercentage);
  const {
    opened: toolbarOpened,
    position,
    mode,
    showToolbar,
    hideToolbar,
  } = useFloatingToolbarState();
  const { isPanelOpen, openPanel, closePanel, togglePanel } = useMemoPanel();
  const {
    highlights,
    isHighlightLoaded,
    addHighlight,
    updateMemo,
    removeHighlight,
  } = useLocalHighlightData({ articleId, contentRef });
  const { getSelectionRange, activeHighlightId } = useFloatingToolbarSelection({
    contentRef,
    onShow: showToolbar,
    onHide: hideToolbar,
  });

  const addNewHighlight = (trigger: 'highlight' | 'memo' = 'highlight') => {
    const contentEl = contentRef.current;
    // 버튼을 누른 시점의 선택을 쓴다.
    const range = getSelectionRange();
    if (!range || !contentEl) return false;

    const highlightData = saveSelection(contentEl, range, articleId);
    window.getSelection()?.removeAllRanges();

    if (!highlightData) {
      toast.error(t('detail.highlight.unavailable'));
      return false;
    }

    addHighlight(highlightData, trigger);
    return true;
  };
  const handleHighlightClick = () => {
    const isNewMode = mode === 'new';
    if (isNewMode)
      trackPostHogEvent('highlight_create_clicked', { article_id: articleId });

    if (isNewMode) {
      addNewHighlight();
    }
    if (!isNewMode && activeHighlightId) {
      removeHighlight({ id: activeHighlightId, trigger: 'toolbar' });
    }

    hideToolbar();
  };

  const handleMemoClick = () => {
    const isNewMode = mode === 'new';

    hideToolbar();

    // 칠하지 못한 선택에는 메모를 달 수 없다.
    if (isNewMode && !addNewHighlight('memo')) return;

    openPanel(isNewMode ? 'create' : 'select');
  };

  useHighlightHoverEffect();

  useArticleContentFontScale({
    ref: contentRef,
    content: String(articleId),
    percentage: fontSizePercentage,
  });

  useEffect(() => {
    if (previousFontSizePercentageRef.current === fontSizePercentage) return;

    previousFontSizePercentageRef.current = fontSizePercentage;

    hideToolbar();
    const selection = window.getSelection();
    if (
      selection?.anchorNode &&
      contentRef.current?.contains(selection.anchorNode)
    ) {
      selection.removeAllRanges();
    }
  }, [contentRef, fontSizePercentage, hideToolbar]);

  useEffect(() => {
    const contentEl = contentRef.current;
    if (!contentEl || !isHighlightLoaded) return;

    // 이미 그린 형광펜은 건너뛰므로, 목록이 바뀔 때마다 다시 실행해도 된다.
    restoreHighlightAll(contentEl, highlights);
  }, [contentRef, highlights, isHighlightLoaded]);

  return (
    <>
      <GuideArticleContent ref={contentRef} articleId={articleId} />
      <FloatingToolbar
        opened={toolbarOpened}
        position={position}
        mode={mode}
        onHighlightButtonClick={handleHighlightClick}
        onMemoButtonClick={handleMemoClick}
      />
      <MemoPanel
        opened={isPanelOpen}
        isLocal
        memos={highlights ?? []}
        removeHighlight={removeHighlight}
        updateMemo={updateMemo}
        onCloseButtonClick={() => closePanel('close')}
        onToggleButtonClick={togglePanel}
      />
    </>
  );
};

export default GuideArticleBody;

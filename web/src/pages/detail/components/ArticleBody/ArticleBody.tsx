import { useModal, toast } from '@bombom/shared/ui-web';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useFloatingToolbarSelection } from './useFloatingToolbarSelection';
import {
  getMaeilMailAnswerUrl,
  MAEIL_MAIL_ANSWER_CHECK_BUTTON_ID,
} from '../../constants/maeilMail';
import { useAddHighlightMutation } from '../../hooks/useAddHighlightMutation';
import { useExternalLinkHandler } from '../../hooks/useExternalLinkHandler';
import { useFloatingToolbarState } from '../../hooks/useFloatingToolbarState';
import { useHighlightNavigation } from '../../hooks/useHighlightNavigation';
import { useHighlights } from '../../hooks/useHighlights';
import { useMaeilMailAnswerButton } from '../../hooks/useMaeilMailAnswerButton';
import { useMemoPanel } from '../../hooks/useMemoPanel';
import { useRemoveHighlightMutation } from '../../hooks/useRemoveHighlighMutation';
import { useUpdateHighlightMutation } from '../../hooks/useUpdateHighlightMutation';
import {
  removeDeletedHighlights,
  restoreHighlightAll,
  saveSelection,
} from '../../utils/highlight';
import ArticleContent from '../ArticleContent/ArticleContent';
import FloatingToolbar from '../FloatingToolbar/FloatingToolbar';
import MaeilMailAnswerModal from '../MaeilMailAnswerModal/MaeilMailAnswerModal';
import MemoPanel from '../MemoPanel/MemoPanel';
import { queries } from '@/apis/queries';
import useScrollRestoration from '@/hooks/useScrollRestoration';
import { trackEvent } from '@/libs/googleAnalytics/gaEvents';
import { trackPostHogEvent } from '@/libs/posthog/posthog';
import { countHighlightMarks, logHighlight } from '@/libs/sentry/highlightLog';
import type { ArticleFontSizePercentage } from '../../constants/articleFontSize';
import type { Highlight } from '../../types/highlight';
import type { GetArticleByIdResponse } from '@/apis/articles/articles.api';
import type { MemoSaveCallback } from '@/libs/posthog/memoEdit';
import type { RefObject } from 'react';

interface ArticleBodyProps {
  contentRef: RefObject<HTMLDivElement | null>;
  articleId: number;
  articleTitle: string;
  highlightId?: number;
  hasSavedEntryPosition?: boolean;
  newsletterName: string;
  articleContent: GetArticleByIdResponse['contents'];
  fontSizePercentage: ArticleFontSizePercentage;
}

const ArticleBody = ({
  contentRef,
  articleId,
  articleTitle,
  highlightId,
  hasSavedEntryPosition = false,
  newsletterName,
  articleContent,
  fontSizePercentage,
}: ArticleBodyProps) => {
  const { t } = useTranslation();
  // 현재 방문에서 생기는 스크롤 기록은 최초 진입 판단에 포함하지 않는다.
  const [restoreHistoryPosition] = useState(hasSavedEntryPosition);
  const navigate = useNavigate();
  const {
    opened: toolbarOpened,
    position,
    mode,
    showToolbar,
    hideToolbar,
  } = useFloatingToolbarState();
  const { isPanelOpen, openPanel, closePanel, togglePanel } = useMemoPanel();
  const previousFontSizePercentageRef = useRef(fontSizePercentage);
  const restoredHighlightsRef = useRef<Highlight[]>([]);
  // 방금 저장해 아직 목록으로 다시 그려 보지 않은 형광펜 id
  const addedHighlightIdsRef = useRef<Set<number>>(new Set());
  const { highlights, isHighlightLoaded, isHighlightQuerySettled } =
    useHighlights({
      articleId,
    });
  const { mutate: addHighlight } = useAddHighlightMutation({
    articleId,
    contentRef,
    onHighlightAdded: (id) => addedHighlightIdsRef.current.add(id),
  });
  const { mutate: updateHighlight } = useUpdateHighlightMutation({
    articleId,
  });
  const { mutate: removeHighlight } = useRemoveHighlightMutation({ articleId });
  const { getSelectionRange, activeHighlightId } = useFloatingToolbarSelection({
    contentRef,
    onShow: showToolbar,
    onHide: hideToolbar,
  });

  useExternalLinkHandler(contentRef);

  const {
    modalRef: maeilMailModalRef,
    openModal: openMaeilMailModal,
    closeModal: closeMaeilMailModal,
    isOpen: isMaeilMailModalOpen,
  } = useModal();

  const isMaeilMailArticle = articleContent.includes(
    MAEIL_MAIL_ANSWER_CHECK_BUTTON_ID,
  );
  const { data: content } = useQuery({
    ...queries.contentByArticleId({ articleId }),
    enabled: isMaeilMailArticle,
  });
  const { data: submittedAnswer } = useQuery({
    ...queries.answerByArticleId({ articleId }),
    enabled: isMaeilMailArticle,
  });
  const contentId = content?.contentId;
  const hasSubmittedAnswer = typeof submittedAnswer === 'string';

  const checkMaeilMailAnswer = () => {
    if (contentId === undefined) {
      toast.error(t('article.answerCheckFailed'));
      return;
    }
    if (hasSubmittedAnswer) {
      navigate({ href: getMaeilMailAnswerUrl(contentId, articleId) });
      return;
    }
    openMaeilMailModal();
    trackPostHogEvent('maeil_mail_answer_opened', { article_id: articleId });
  };

  useMaeilMailAnswerButton({
    contentRef,
    onAnswerButtonClick: checkMaeilMailAnswer,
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

  const updateMemo = (
    id: number,
    memo: string,
    onSettled?: MemoSaveCallback,
  ) => {
    updateHighlight({ id, memo, onSettled });
  };

  const addNewHighlight = (trigger: 'highlight' | 'memo') => {
    const contentEl = contentRef.current;
    if (!contentEl) return false;

    // 버튼을 누른 시점의 선택을 쓴다. 선택이 없으면 요청을 보내지 않고 안내만 한다.
    const range = getSelectionRange();
    const highlightData = range
      ? saveSelection(contentEl, range, articleId)
      : null;
    logHighlight('highlight.add.click', {
      articleId,
      mode,
      trigger,
      selectionLength: window.getSelection()?.toString().length ?? 0,
      savedTextLength: highlightData?.text.length ?? 0,
      hasSavedSelection: highlightData !== null,
    });
    window.getSelection()?.removeAllRanges();

    if (!highlightData) {
      toast.error(t('detail.highlight.unavailable'));
      return false;
    }

    addHighlight({ params: highlightData, trigger });
    return true;
  };

  const removeHighlightFrom =
    (source: 'toolbar' | 'memo_panel') =>
    ({ id }: { id: number }) => {
      logHighlight('highlight.remove', { articleId, highlightId: id, source });
      removeHighlight({
        id,
        trigger: source === 'toolbar' ? 'toolbar' : 'panel',
        hasMemo: !!highlights.find((item) => item.id === id)?.memo,
      });
    };

  const handleHighlightClick = () => {
    const isNewMode = mode === 'new';
    if (isNewMode)
      trackPostHogEvent('highlight_create_clicked', { article_id: articleId });

    if (isNewMode && addNewHighlight('highlight')) {
      trackEvent({
        category: 'Memo',
        action: 'FloatingToolbar - 하이라이트 추가',
        label: '아티클 본문',
      });
    }
    if (!isNewMode && activeHighlightId) {
      removeHighlightFrom('toolbar')({ id: activeHighlightId });

      trackEvent({
        category: 'Memo',
        action: 'FloatingToolbar - 하이라이트 삭제',
        label: '아티클 본문',
      });
    }

    hideToolbar();
  };

  const handleMemoClick = () => {
    const isNewMode = mode === 'new';

    hideToolbar();

    if (isNewMode) {
      // 칠하지 못한 선택에는 메모를 달 수 없다.
      if (!addNewHighlight('memo')) return;

      trackEvent({
        category: 'Memo',
        action: 'FloatingToolbar - 메모 추가',
        label: '아티클 본문',
      });
    }

    openPanel(isNewMode ? 'create' : 'select');
  };

  useEffect(() => {
    const contentEl = contentRef.current;
    if (!contentEl || !articleContent || !isHighlightLoaded) return;

    // 목록이 갱신될 때마다 화면을 목록에 맞춘다.
    // 방금 칠해 아직 목록에 없는 형광펜은 지우지 않도록, 이전 목록에 있던 것만 지운다.
    removeDeletedHighlights(
      contentEl,
      restoredHighlightsRef.current,
      highlights,
    );
    restoreHighlightAll(contentEl, highlights);
    restoredHighlightsRef.current = highlights;

    // 방금 저장한 형광펜이 목록으로 다시 그렸는데도 본문에 없으면 남긴다.
    const addedHighlightIds = addedHighlightIdsRef.current;
    highlights.forEach(({ id }) => {
      if (!addedHighlightIds.has(id)) return;

      addedHighlightIds.delete(id);
      if (countHighlightMarks(contentEl, id) === 0) {
        logHighlight('highlight.restore.missing', {
          articleId,
          highlightId: id,
        });
      }
    });
  }, [articleContent, articleId, contentRef, highlights, isHighlightLoaded]);

  const restoreSavedPosition = useScrollRestoration({
    pathname: String(articleId),
    enabled: highlightId === undefined,
  });
  useHighlightNavigation({
    articleId,
    highlightId: restoreHistoryPosition ? undefined : highlightId,
    contentRef,
    highlights,
    isHighlightQuerySettled,
    restoreSavedPosition,
  });

  return (
    <>
      <ArticleContent
        ref={contentRef}
        newsletterName={newsletterName}
        content={articleContent}
        fontSizePercentage={fontSizePercentage}
      />
      <FloatingToolbar
        opened={toolbarOpened}
        position={position}
        mode={mode}
        onHighlightButtonClick={handleHighlightClick}
        onMemoButtonClick={handleMemoClick}
      />
      <MemoPanel
        opened={isPanelOpen}
        memos={highlights ?? []}
        removeHighlight={removeHighlightFrom('memo_panel')}
        updateMemo={updateMemo}
        onCloseButtonClick={() => closePanel('close')}
        onToggleButtonClick={togglePanel}
      />
      <MaeilMailAnswerModal
        modalRef={maeilMailModalRef}
        isOpen={isMaeilMailModalOpen}
        onClose={closeMaeilMailModal}
        articleId={articleId}
        contentId={contentId}
        question={articleTitle}
      />
    </>
  );
};

export default ArticleBody;

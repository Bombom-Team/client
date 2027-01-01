import styled from '@emotion/styled';
import { Info, TriangleAlert } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { MAX_STORAGE_COUNT } from '../../constants/storage';
import { useStorageUsage } from '../../hooks/useStorageUsage';
import StorageUsageError from '../StorageUsageError/StorageUsageError';
import Tooltip from '@/components/Tooltip/Tooltip';
import { useClickOutsideRef } from '@/hooks/useClickOutsideRef';
import useKeydownEscape from '@/hooks/useKeydownEscape';
import { observeExposure } from '@/libs/posthog/exposure';
import { trackPostHogEvent } from '@/libs/posthog/posthog';
import { scaleRemLikeText } from '@/libs/webview/appFontScale';
import { calculateRate } from '@/utils/math';
import type { PointerEvent } from 'react';

const TOOLTIP_ID = 'storage-usage-guide';
const CLOSE_DELAY_MS = 150;
// 옆 글자(theme의 t4)와 같은 크기다. 앱에서 글자가 커지면 같은 비율로 커진다
const USAGE_ICON_SIZE = scaleRemLikeText(0.875);

const StorageUsageCount = () => {
  const { t } = useTranslation();
  const [isGuideOpened, setIsGuideOpened] = useState(false);
  const helpButtonRef = useRef<HTMLButtonElement>(null);
  const { usedCount, isNearlyFull, isFailed, isRetrying, retry } =
    useStorageUsage();

  const closeTimerRef = useRef<number | null>(null);

  const cancelScheduledClose = useCallback(() => {
    if (closeTimerRef.current === null) return;
    window.clearTimeout(closeTimerRef.current);
    closeTimerRef.current = null;
  }, []);

  const openGuide = () => {
    cancelScheduledClose();
    if (!isGuideOpened) trackPostHogEvent('storage_usage_help_opened', {});
    setIsGuideOpened(true);
  };

  const closeGuide = useCallback(() => {
    cancelScheduledClose();
    setIsGuideOpened(false);
  }, [cancelScheduledClose]);

  // 아이콘에서 안내로 마우스를 옮기는 동안 닫히지 않도록 닫기를 잠깐 미룬다
  const scheduleClose = () => {
    cancelScheduledClose();
    closeTimerRef.current = window.setTimeout(closeGuide, CLOSE_DELAY_MS);
  };

  useEffect(() => cancelScheduledClose, [cancelScheduledClose]);

  const containerRef = useClickOutsideRef<HTMLDivElement>(
    isGuideOpened ? closeGuide : null,
  );
  useKeydownEscape(isGuideOpened ? closeGuide : null);

  const handlePointerEnter = (event: PointerEvent<HTMLButtonElement>) => {
    if (event.pointerType === 'mouse') openGuide();
  };

  const handlePointerLeave = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType === 'mouse') scheduleClose();
  };

  const handleGuidePointerEnter = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'mouse') cancelScheduledClose();
  };

  if (isFailed) {
    return <StorageUsageError isRetrying={isRetrying} onRetry={retry} />;
  }

  // 개수를 모르는 동안 0개로 보이지 않게 한다
  if (usedCount === undefined) return null;

  const rate = calculateRate(usedCount, MAX_STORAGE_COUNT);
  const Icon = isNearlyFull ? TriangleAlert : Info;

  return (
    <Container ref={containerRef}>
      <ExposureWrapper
        ref={observeExposure('storage_usage_viewed', {
          value: Math.floor(rate / 10) * 10,
        })}
      >
        <UsageButton
          ref={helpButtonRef}
          type="button"
          aria-label={t('storage.usage.openLabel', {
            current: usedCount,
            max: MAX_STORAGE_COUNT,
          })}
          aria-describedby={isGuideOpened ? TOOLTIP_ID : undefined}
          isNearlyFull={isNearlyFull}
          onClick={openGuide}
          onPointerEnter={handlePointerEnter}
          onPointerLeave={handlePointerLeave}
          onFocus={openGuide}
          onBlur={closeGuide}
        >
          <UsageText>
            <CurrentCount>{usedCount}</CurrentCount> / {MAX_STORAGE_COUNT}
          </UsageText>
          <Icon aria-hidden />
        </UsageButton>
      </ExposureWrapper>
      <Tooltip
        id={TOOLTIP_ID}
        opened={isGuideOpened}
        placement="bottom-right"
        anchorRef={helpButtonRef}
        onPointerEnter={handleGuidePointerEnter}
        onPointerLeave={handlePointerLeave}
      >
        <GuideTitle>{t('storage.usage.guideTitle')}</GuideTitle>
        <GuideList>
          <GuideItem>
            {t('storage.usage.autoDelete', { max: MAX_STORAGE_COUNT })}
          </GuideItem>
          <GuideItem>
            {t('storage.usage.keepReceiving', { max: MAX_STORAGE_COUNT })}
          </GuideItem>
          <GuideItem>
            {t('storage.usage.bookmarkExcluded', { max: MAX_STORAGE_COUNT })}
          </GuideItem>
          <GuideItem>{t('storage.usage.deletedGone')}</GuideItem>
        </GuideList>
      </Tooltip>
    </Container>
  );
};

export default StorageUsageCount;

const Container = styled.div`
  display: flex;
  align-items: center;
`;

const ExposureWrapper = styled.div``;

const UsageButton = styled.button<{ isNearlyFull: boolean }>`
  padding: 4px;

  display: flex;
  gap: 4px;
  flex-shrink: 0;
  align-items: center;

  color: ${({ theme, isNearlyFull }) =>
    isNearlyFull ? theme.colors.categoryRed : theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t4Regular};
  white-space: nowrap;

  cursor: help;

  svg {
    width: ${USAGE_ICON_SIZE};
    height: ${USAGE_ICON_SIZE};

    flex-shrink: 0;
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.primaryBomBom};
    outline-offset: 2px;
  }
`;

const UsageText = styled.span``;

const CurrentCount = styled.strong`
  font: ${({ theme }) => theme.fonts.t4Bold};
`;

const GuideTitle = styled.p`
  margin-bottom: 4px;
  font: ${({ theme }) => theme.fonts.t3Bold};
`;

/* 어절 단위로 줄을 바꾼 뒤 오른쪽 여백이 남지 않도록, 가장 긴 줄(약 224px)에 여유 8px과 왼쪽 들여쓰기 16px을 더한 너비 */
const GuideList = styled.ul`
  width: 248px;
  padding-left: 16px;

  display: flex;
  gap: 4px;
  flex-direction: column;

  list-style: disc;
  word-break: keep-all;
`;

const GuideItem = styled.li``;

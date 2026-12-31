import styled from '@emotion/styled';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { trackReadingActivityInteraction } from '../../utils/trackReadingActivity';
import Tooltip from '@/components/Tooltip/Tooltip';
import { useClickOutsideRef } from '@/hooks/useClickOutsideRef';
import useKeydownEscape from '@/hooks/useKeydownEscape';
import { trackPostHogEvent } from '@/libs/posthog/posthog';
import { textIconSize } from '@/libs/webview/appFontScale';
import type { PointerEvent } from 'react';
import HelpIcon from '#/assets/svg/help.svg';

const TOOLTIP_ID = 'streak-rule-tooltip';
const CLOSE_DELAY_MS = 150;
const STREAK_RULES = ['weekend', 'noNewsletter', 'shield', 'noShield'] as const;

// 보관함 용량 안내(StorageUsageCount)와 같은 방식으로 연다.
// 마우스는 올리면, 터치는 탭하면, 키보드는 포커스하면 열고, 바깥 클릭·Esc·포커스 이동으로 닫는다.
const StreakRuleHelp = () => {
  const { t } = useTranslation();
  const [isOpened, setIsOpened] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const closeTimerRef = useRef<number | null>(null);

  const cancelScheduledClose = useCallback(() => {
    if (closeTimerRef.current === null) return;
    window.clearTimeout(closeTimerRef.current);
    closeTimerRef.current = null;
  }, []);

  const open = () => {
    cancelScheduledClose();
    if (!isOpened) trackPostHogEvent('streak_help_opened', {});
    setIsOpened(true);
  };

  // 마우스 올리기·포커스는 지나가기만 해도 생기므로, 직접 누른 경우만 기록한다.
  const handleClick = () => {
    trackReadingActivityInteraction('연속 읽기 도움말 열기');
    open();
  };

  const close = useCallback(() => {
    cancelScheduledClose();
    setIsOpened(false);
  }, [cancelScheduledClose]);

  // 아이콘에서 안내로 마우스를 옮기는 동안 닫히지 않도록 닫기를 잠깐 미룬다.
  const scheduleClose = () => {
    cancelScheduledClose();
    closeTimerRef.current = window.setTimeout(close, CLOSE_DELAY_MS);
  };

  useEffect(() => cancelScheduledClose, [cancelScheduledClose]);

  const containerRef = useClickOutsideRef<HTMLSpanElement>(
    isOpened ? close : null,
  );
  useKeydownEscape(isOpened ? close : null);

  const handlePointerEnter = (event: PointerEvent<HTMLButtonElement>) => {
    if (event.pointerType === 'mouse') open();
  };

  const handlePointerLeave = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType === 'mouse') scheduleClose();
  };

  const handleTooltipPointerEnter = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'mouse') cancelScheduledClose();
  };

  return (
    <Container ref={containerRef}>
      <HelpButton
        ref={buttonRef}
        type="button"
        aria-label={t('my.activity.streakRules.label')}
        aria-describedby={isOpened ? TOOLTIP_ID : undefined}
        onClick={handleClick}
        onPointerEnter={handlePointerEnter}
        onPointerLeave={handlePointerLeave}
        onFocus={open}
        onBlur={close}
      >
        <HelpIcon aria-hidden="true" />
      </HelpButton>
      <Tooltip
        id={TOOLTIP_ID}
        opened={isOpened}
        placement="bottom-left"
        anchorRef={buttonRef}
        onPointerEnter={handleTooltipPointerEnter}
        onPointerLeave={handlePointerLeave}
      >
        <RuleList>
          {STREAK_RULES.map((rule) => (
            <RuleItem key={rule}>
              {t(`my.activity.streakRules.${rule}`)}
            </RuleItem>
          ))}
        </RuleList>
      </Tooltip>
    </Container>
  );
};

export default StreakRuleHelp;

const Container = styled.span`
  display: flex;
`;

const HelpButton = styled.button`
  padding: 0;
  border: none;

  display: flex;
  align-items: center;

  background-color: transparent;
  color: ${({ theme }) => theme.colors.textTertiary};

  cursor: help;

  svg {
    ${textIconSize(16)}
  }

`;

const RuleList = styled.ul`
  margin: 0;
  padding-left: 16px;

  display: flex;
  gap: 4px;
  flex-direction: column;
`;

const RuleItem = styled.li`
  list-style: disc;
`;

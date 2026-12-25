import styled from '@emotion/styled';
import {
  DEFAULT_DURATION,
  DEFAULT_LIMIT,
  DEFAULT_OFFSET,
  DEFAULT_POSITION,
} from './Toast.constants';
import ToastItem from './ToastItem';
import { useToasts } from './useToasts';
import { useDevice } from '../hooks/useDevice';
import type { ToastPosition } from './Toast.types';

interface ToastProps {
  limit?: number;
  duration?: number;
  position?: ToastPosition;
  /** 토스트가 노출되는 모서리(top/bottom)로부터의 간격(CSS 길이). 하단 탭 등 고정 요소를 피할 때 사용. */
  offset?: string;
  /** success 아이콘 색. 서비스 브랜드 색이 다를 때 사용. */
  successColor?: string;
}

const Toast = ({
  limit = DEFAULT_LIMIT,
  duration = DEFAULT_DURATION,
  position = DEFAULT_POSITION,
  offset = DEFAULT_OFFSET,
  successColor,
}: ToastProps) => {
  const { toasts } = useToasts(limit);
  const device = useDevice();
  const isMobile = device !== 'pc';

  return (
    <Container role="log" aria-label="Notifications">
      <StackWrapper position={position} offset={offset} isMobile={isMobile}>
        {toasts.map((toast) => (
          <ToastItem
            key={toast.id}
            toast={toast}
            isTop={position.startsWith('top')}
            duration={duration}
            isMobile={isMobile}
            successColor={successColor}
          />
        ))}
      </StackWrapper>
    </Container>
  );
};

export default Toast;

const Container = styled.div`
  position: fixed;
  z-index: ${({ theme }) => theme.zIndex.toast};

  inset: 0;
  pointer-events: none;
`;

const mapPosition = (p: ToastPosition, offset: string, isMobile: boolean) => {
  const base = {
    top: 'auto',
    bottom: 'auto',
    left: 'auto',
    right: 'auto',
    transform: '',
    alignItems: 'stretch',
  };
  if (p.startsWith('top')) base.top = offset;
  if (p.startsWith('bottom')) base.bottom = offset;
  // 모바일은 좌우 위치와 관계없이 화면 폭을 채운다.
  if (isMobile) {
    return { ...base, left: '16px', right: '16px', alignItems: 'center' };
  }
  if (p.endsWith('left')) {
    base.left = '16px';
    base.alignItems = 'flex-start';
  }
  if (p.endsWith('right')) {
    base.right = '16px';
    base.alignItems = 'flex-end';
  }
  if (p.endsWith('center')) {
    base.left = '50%';
    base.transform = 'translateX(-50%)';
    base.alignItems = 'center';
  }
  return base;
};

const StackWrapper = styled.div<{
  position: ToastPosition;
  offset: string;
  isMobile: boolean;
}>`
  position: fixed;

  display: flex;
  ${({ position, offset, isMobile }) => mapPosition(position, offset, isMobile)}
  gap: 8px;
  flex-direction: column;

  pointer-events: none;
`;

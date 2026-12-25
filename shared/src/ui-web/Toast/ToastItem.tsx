import { keyframes } from '@emotion/react';
import styled from '@emotion/styled';
import { useEffect } from 'react';
import { hideToast } from './utils/toastActions';
import { useDevice } from '../hooks/useDevice';
import { ErrorIcon, SuccessIcon, InfoIcon } from '../icons/ToastIcons';
import type { ToastData, ToastVariant } from './Toast.types';
import type { FunctionComponent, SVGProps } from 'react';

const iconMap: Record<
  ToastVariant,
  FunctionComponent<SVGProps<SVGSVGElement>>
> = {
  error: ErrorIcon,
  info: InfoIcon,
  success: SuccessIcon,
};

const EXIT_DURATION_MS = 200;

interface ToastItemProps {
  toast: ToastData;
  isTop: boolean;
  duration: number;
  successColor?: string;
}

const ToastItem = ({
  toast,
  isTop,
  duration,
  successColor,
}: ToastItemProps) => {
  const device = useDevice();
  const isMobile = device !== 'pc';
  const ToastIcon = iconMap[toast.variant];

  useEffect(() => {
    const timerId = setTimeout(() => {
      if (toast.id) hideToast(toast.id);
    }, duration);
    return () => {
      clearTimeout(timerId);
    };
  }, [duration, toast.id]);

  return (
    <Container isTop={isTop} isMobile={isMobile} duration={duration}>
      <IconWrapper variant={toast.variant} successColor={successColor}>
        <ToastIcon aria-hidden="true" />
      </IconWrapper>
      <Content>{toast.message}</Content>
    </Container>
  );
};

export default ToastItem;

const enterDown = keyframes`
  from { transform: translateY(-8px); opacity: 0; }
  to   { transform: translateY(0); opacity: 1; }
`;
const enterUp = keyframes`
  from { transform: translateY(8px); opacity: 0; }
  to   { transform: translateY(0); opacity: 1; }
`;

const exitUp = keyframes`
  from { transform: translateY(0); opacity: 1; }
  to   { transform: translateY(-8px); opacity: 0; }
`;
const exitDown = keyframes`
  from { transform: translateY(0); opacity: 1; }
  to   { transform: translateY(8px); opacity: 0; }
`;

const Container = styled.div<{
  isTop: boolean;
  isMobile: boolean;
  duration: number;
}>`
  width: ${({ isMobile }) => (isMobile ? '100%' : 'fit-content')};
  max-width: 420px;
  padding: 16px;
  border-radius: 12px;
  box-shadow: 0 4px 16px rgb(0 0 0 / 16%);

  display: flex;
  gap: 8px;
  align-items: flex-start;

  background-color: ${({ theme }) => theme.colors.textPrimary};

  pointer-events: auto;
  will-change: transform, opacity;

  @media (prefers-reduced-motion: no-preference) {
    /* 퇴장은 노출 시간이 끝나는 시점에 맞춰 끝나고, 그때 목록에서 제거된다 */
    animation:
      ${({ isTop }) => (isTop ? enterDown : enterUp)} 160ms ease-out both,
      ${({ isTop }) => (isTop ? exitUp : exitDown)} ${EXIT_DURATION_MS}ms
        ease-in ${({ duration }) => duration - EXIT_DURATION_MS}ms forwards;
  }
`;

const IconWrapper = styled.span<{
  variant: ToastVariant;
  successColor?: string;
}>`
  display: flex;
  flex-shrink: 0;

  color: ${({ theme, variant, successColor }) =>
    ({
      success: successColor ?? theme.colors.primaryBomBom,
      error: theme.colors.error,
      info: theme.colors.stroke,
    })[variant]};
`;

// 나눔고딕은 줄 안에서 글자가 위로 치우쳐 보여 아이콘 중심에 맞게 내린다.
const Content = styled.div`
  min-width: 0;
  padding-top: 2px;

  color: ${({ theme }) => theme.colors.white};
  font: ${({ theme }) => theme.fonts.t5Regular};

  overflow-wrap: anywhere;
  word-break: keep-all;
`;

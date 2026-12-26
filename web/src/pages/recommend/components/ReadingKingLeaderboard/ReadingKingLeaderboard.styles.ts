import styled from '@emotion/styled';
import { Link } from '@tanstack/react-router';

export const Container = styled.section`
  width: 100%;
  max-width: 400px;
  padding: 22px;
  border: 1px solid ${({ theme }) => theme.colors.dividers};
  border-radius: 20px;
  box-shadow:
    0 10px 15px -3px rgb(0 0 0 / 10%),
    0 4px 6px -4px rgb(0 0 0 / 10%);

  display: flex;
  gap: 16px;
  flex-direction: column;

  background: rgb(255 255 255 / 80%);

  backdrop-filter: blur(10px);
`;

export const TitleWrapper = styled.div`
  position: relative;
  width: 100%;

  display: flex;
  gap: 8px;
  align-items: center;
`;

export const TitleIcon = styled.div`
  width: 28px;
  height: 28px;
  border-radius: 12px;

  display: flex;
  align-items: center;
  justify-content: center;

  background-color: ${({ theme }) => theme.colors.primaryBomBom};
`;

export const Title = styled.h3`
  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t7Bold};
`;

export const TabToggle = styled.div`
  padding: 2px;
  border-radius: 30px;

  display: flex;
  gap: 4px;
  flex: 0 1 288px;

  background-color: ${({ theme }) => theme.colors.dividers};
`;

/* 자리가 넉넉하면 세 탭의 폭이 같고, 좁은 휴대폰에서는 글자 폭만큼만 차지한다. */
export const TabButton = styled.button<{ active: boolean }>`
  min-width: fit-content;
  padding: 8px 4px;
  border: none;
  border-radius: 30px;

  flex: 1 1 0;

  background-color: ${({ active }) => (active ? '#fff' : 'transparent')};
  color: ${({ theme, active }) =>
    active ? theme.colors.textPrimary : theme.colors.textTertiary};
  font: ${({ theme }) => theme.fonts.t4Bold};
  white-space: nowrap;

  cursor: pointer;
  transition:
    background-color 0.2s,
    color 0.2s;
`;

export const InfoIcon = styled.div`
  position: relative;

  display: flex;
  align-items: center;

  color: ${({ theme }) => theme.colors.textTertiary};

  cursor: help;
`;

export const CountdownWrapper = styled.div`
  display: flex;
  gap: 8px;
  align-items: center;
  justify-content: center;
`;

export const Countdown = styled.div`
  position: relative;
  min-width: 36px;

  flex-shrink: 0;

  color: ${({ theme }) => theme.colors.primaryBomBom};
  font: ${({ theme }) => theme.fonts.t5Regular};
  white-space: nowrap;

  cursor: help;
`;

export const CountdownLoadingDots = styled.div`
  --dot-gradient: no-repeat
    radial-gradient(
      circle closest-side,
      ${({ theme }) => theme.colors.primaryDark} 70%,
      #0000
    );

  width: 36px;

  background:
    var(--dot-gradient) 0% 50%,
    var(--dot-gradient) 50% 50%,
    var(--dot-gradient) 100% 50%;
  background-size: calc(100% / 3) 100%;

  animation: l7 1s infinite linear;

  aspect-ratio: 4;

  @keyframes l7 {
    33% {
      background-size:
        calc(100% / 3) 0%,
        calc(100% / 3) 100%,
        calc(100% / 3) 100%;
    }

    50% {
      background-size:
        calc(100% / 3) 100%,
        calc(100% / 3) 0%,
        calc(100% / 3) 100%;
    }

    66% {
      background-size:
        calc(100% / 3) 100%,
        calc(100% / 3) 100%,
        calc(100% / 3) 0%;
    }
  }
`;

export const LeaderboardList = styled.div`
  min-height: fit-content;

  display: flex;
  gap: 24px;
  flex-direction: column;
`;

export const Divider = styled.div`
  border-top: 1px solid ${({ theme }) => theme.colors.dividers};
`;

export const EmptyText = styled.p`
  padding: 24px 0;

  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t5Regular};
  text-align: center;

  word-break: keep-all;
`;

// 목록 아래에서 더 자세한 화면으로 보내는 버튼
export const MoreLink = styled(Link)`
  min-height: 36px;
  padding: 0 12px 0 16px;
  border: 1px solid ${({ theme }) => theme.colors.stroke};
  border-radius: 12px;

  display: flex;
  gap: 4px;
  align-items: center;
  align-self: center;

  background-color: ${({ theme }) => theme.colors.white};
  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t4Regular};

  text-decoration: none;

  &:hover {
    background-color: ${({ theme }) => theme.colors.backgroundHover};
  }
`;

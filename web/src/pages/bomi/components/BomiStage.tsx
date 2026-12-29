import { useDevice } from '@bombom/shared/ui-web';
import { keyframes } from '@emotion/react';
import styled from '@emotion/styled';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { MOBILE_STAGE_HEIGHT } from '../constants/bomiLayout';
import BomiAvatar from '@/components/BomiAvatar/BomiAvatar';
import { MOBILE_HORIZONTAL_PADDING } from '@/components/PageLayout/PageLayout.constants';
import type { BomiLook } from '@/apis/bomi/bomi.api';

const GREETING_DURATION_MS = 1800;

interface BomiStageProps {
  look: BomiLook;
}

// 꾸미기 화면의 미리보기. 봄이는 숨쉬고 눈을 깜빡이며, 누르면 찌부됐다가 튀어 오르며 인사한다.
const BomiStage = ({ look }: BomiStageProps) => {
  const { t } = useTranslation();
  const device = useDevice();
  const isPC = device === 'pc';
  const [pokeCount, setPokeCount] = useState(0);
  const [isGreeting, setIsGreeting] = useState(false);

  useEffect(() => {
    if (pokeCount === 0) return;

    setIsGreeting(true);
    const timer = setTimeout(() => setIsGreeting(false), GREETING_DURATION_MS);

    return () => clearTimeout(timer);
  }, [pokeCount]);

  const handlePokeClick = () => {
    setPokeCount((prev) => prev + 1);
  };

  return (
    <Container isPC={isPC}>
      <PokeButton
        type="button"
        aria-label={t('bomi.poke')}
        onClick={handlePokeClick}
        isPC={isPC}
      >
        {/* 같은 애니메이션을 다시 재생하려고 누를 때마다 이름이 다른 두 keyframes를 번갈아 쓴다 */}
        <Bounce pokeCount={pokeCount}>
          <Breathing>
            <BomiAvatar {...look} size={isPC ? 380 : 200} isBlinking />
          </Breathing>
        </Bounce>
      </PokeButton>

      <GreetingRegion aria-live="polite" isPC={isPC}>
        {isGreeting && (
          <GreetingBubble key={pokeCount}>{t('bomi.greeting')}</GreetingBubble>
        )}
      </GreetingRegion>
    </Container>
  );
};

export default BomiStage;

// 봄이의 발끝이 캔버스 맨 아래에 있어 바닥(아래쪽 띠)에 서 있게 보인다.
// 모바일은 페이지 여백을 넘어 화면 끝까지 채운다. 아이템 목록 위에 붙어 있어 목록 자리를 남기려고 낮게 둔다.
const Container = styled.div<{ isPC: boolean }>`
  overflow: hidden;
  position: relative;
  height: ${({ isPC }) => (isPC ? '440px' : `${MOBILE_STAGE_HEIGHT}px`)};
  margin: ${({ isPC }) =>
    isPC
      ? '0'
      : `-${MOBILE_HORIZONTAL_PADDING}px -${MOBILE_HORIZONTAL_PADDING}px 0`};
  border-radius: ${({ isPC }) => (isPC ? '20px' : '0')};

  display: flex;
  flex: 1;
  flex-shrink: 0;
  align-items: flex-end;
  justify-content: center;

  background: linear-gradient(
    ${({ theme }) => theme.colors.primaryInfo} 88%,
    ${({ theme }) => theme.colors.primaryLight} 88%
  );
`;

// 모바일은 아래 시트가 미리보기 위로 올라오는 만큼 봄이를 띄운다
const PokeButton = styled.button<{ isPC: boolean }>`
  margin-bottom: ${({ isPC }) => (isPC ? '12px' : '36px')};
  padding: 0;
  border: none;

  display: flex;

  background: none;

  cursor: pointer;

  -webkit-tap-highlight-color: transparent;
`;

// 누를 때마다 같은 움직임을 다시 재생하려고 두 keyframes를 번갈아 쓴다.
// Emotion은 내용이 같으면 이름도 같게 만들어, 끝 지점(100%)을 적은 쪽과 안 적은 쪽으로 내용을 다르게 둔다.
const pokeOdd = keyframes`
  28% {
    transform: scale(1.07, 0.92);
  }

  58% {
    transform: scale(0.96, 1.06) translateY(-8px);
  }
`;

const pokeEven = keyframes`
  28% {
    transform: scale(1.07, 0.92);
  }

  58% {
    transform: scale(0.96, 1.06) translateY(-8px);
  }

  100% {
    transform: none;
  }
`;

const breath = keyframes`
  50% {
    transform: scale(1.012, 0.988);
  }
`;

const greet = keyframes`
  from {
    opacity: 0;
    transform: scale(0.7) translateY(8px);
  }
`;

const Bounce = styled.div<{ pokeCount: number }>`
  animation: ${({ pokeCount }) => {
    if (pokeCount === 0) return 'none';
    return pokeCount % 2 === 0 ? pokeEven : pokeOdd;
  }}
    0.46s cubic-bezier(0.3, 1.5, 0.5, 1);
  transform-origin: bottom center;

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

const Breathing = styled.div`
  animation: ${breath} 3.4s ease-in-out infinite;
  transform-origin: bottom center;

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

// 봄이 머리 오른쪽 위에 말풍선을 띄운다
const GreetingRegion = styled.div<{ isPC: boolean }>`
  position: absolute;
  top: ${({ isPC }) => (isPC ? '48px' : '24px')};
  left: calc(50% + ${({ isPC }) => (isPC ? '112px' : '72px')});
`;

const GreetingBubble = styled.p`
  position: relative;
  padding: 8px 16px;
  border-radius: 20px;
  box-shadow: 0 4px 12px rgb(0 0 0 / 8%);

  background-color: ${({ theme }) => theme.colors.white};
  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t5Bold};
  white-space: nowrap;

  animation: ${greet} 0.28s cubic-bezier(0.3, 1.5, 0.5, 1);

  transform-origin: bottom left;

  &::before {
    position: absolute;
    bottom: -8px;
    left: 16px;
    border-top: 12px solid ${({ theme }) => theme.colors.white};
    border-right: 8px solid transparent;
    border-left: 8px solid transparent;

    content: '';
  }

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

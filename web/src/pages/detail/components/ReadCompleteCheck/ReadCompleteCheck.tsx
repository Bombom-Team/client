import styled from '@emotion/styled';
import { lazy, Suspense } from 'react';
import { SentryErrorBoundary } from '@/libs/sentry/sentryUtils';

const DotLottieReact = lazy(async () => {
  const lottie = await import('@lottiefiles/dotlottie-react');
  return { default: lottie.DotLottieReact };
});

interface ReadCompleteCheckProps {
  size: number;
}

const ReadCompleteCheck = ({ size }: ReadCompleteCheckProps) => {
  const placeholder = <Placeholder size={size} />;

  return (
    <SentryErrorBoundary fallback={placeholder}>
      <Suspense fallback={placeholder}>
        <DotLottieReact
          src="/assets/lottie/success-check.lottie"
          style={{ width: `${size}px`, height: `${size}px` }}
          loop={false}
          autoplay
        />
      </Suspense>
    </SentryErrorBoundary>
  );
};

export default ReadCompleteCheck;

const Placeholder = styled.div<{ size: number }>`
  width: ${({ size }) => size}px;
  height: ${({ size }) => size}px;
`;

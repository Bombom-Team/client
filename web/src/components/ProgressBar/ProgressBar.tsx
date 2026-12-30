import styled from '@emotion/styled';

type Variant = 'rounded' | 'rectangular';

interface ProgressBarProps {
  rate: number;
  caption?: string;
  transition?: boolean | number;
  variant?: Variant;
  gaugeColor?: string;
  captionColor?: string;
}

/**
 * 진행률을 시각적으로 표시하는 컴포넌트입니다.
 *
 * @param rate - 진행률(%) (0-100)
 * @param caption - 진행률 설명 텍스트 (선택사항)
 * @param transition - 애니메이션 전환 시간 (false: 애니메이션 비활성화, true: 기본값, number: 해당 시간(초), 기본값: 0.5)
 * @param variant - 진행바 스타일 ('rounded' | 'rectangular', 기본값: 'rounded')
 * @param gaugeColor - 채워진 부분의 색 (선택사항, 기본값: primaryBomBom)
 * @param captionColor - 설명 텍스트의 색 (선택사항, 기본값: textSecondary)
 */
const ProgressBar = ({
  rate,
  caption,
  transition = 0.5,
  variant = 'rounded',
  gaugeColor,
  captionColor,
  ...props
}: ProgressBarProps) => {
  const hasCaption = Boolean(caption);

  return (
    <Container hasCaption={hasCaption} {...props}>
      <ProgressOverlay variant={variant} hasCaption={hasCaption}>
        <ProgressGauge
          rate={rate}
          transitionDuration={transition === true ? 0.5 : transition}
          variant={variant}
          gaugeColor={gaugeColor}
        />
      </ProgressOverlay>
      {caption && (
        <ProgressCaption captionColor={captionColor}>{caption}</ProgressCaption>
      )}
    </Container>
  );
};

export default ProgressBar;

const Container = styled.div<{ hasCaption: boolean }>`
  width: 100%;
  height: ${({ hasCaption }) => (hasCaption ? 'auto' : '10px')};
`;

const ProgressOverlay = styled.div<{
  variant: 'rounded' | 'rectangular';
  hasCaption: boolean;
}>`
  width: 100%;
  height: ${({ hasCaption }) => (hasCaption ? '10px' : '100%')};
  border-radius: ${({ variant }) => (variant === 'rounded' ? '10px' : '0')};

  background-color: ${({ theme }) => theme.colors.primaryLight};
`;

const ProgressGauge = styled.div<{
  rate: number;
  transitionDuration: false | number;
  variant: 'rounded' | 'rectangular';
  gaugeColor?: string;
}>`
  overflow: hidden;
  width: ${({ rate }) => `${rate}%`};
  height: 100%;
  max-width: 100%;
  border-radius: ${({ rate, variant }) => {
    if (variant === 'rectangular') return '0';
    return rate >= 100 ? '10px' : '10px 0 0 10px';
  }};

  background-color: ${({ theme, gaugeColor }) =>
    gaugeColor ?? theme.colors.primaryBomBom};

  ${({ transitionDuration }) =>
    transitionDuration &&
    `transition: width ${transitionDuration}s ease-in-out`};
`;

const ProgressCaption = styled.p<{ captionColor?: string }>`
  width: 100%;

  color: ${({ theme, captionColor }) =>
    captionColor ?? theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t3Regular};
  text-align: end;
  white-space: nowrap;
`;

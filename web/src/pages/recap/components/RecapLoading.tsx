import { keyframes } from '@emotion/react';
import styled from '@emotion/styled';
import { useTranslation } from 'react-i18next';
import RecapEnvelope from './RecapEnvelope';

const RecapLoading = () => {
  const { t } = useTranslation();
  return (
    <Container>
      <RecapEnvelope />
      <Label>{t('recap.title')}</Label>
      <Message role="status">{t('recap.loading')}</Message>
    </Container>
  );
};

export default RecapLoading;

const float = keyframes`
  50% { translate: 0 -9px; }
`;

const shadow = keyframes`
  50% { transform: scaleX(0.82); opacity: 0.55; }
`;

const sparkle = keyframes`
  50% { opacity: 0.35; }
`;

const Container = styled.main`
  --accent: ${({ theme }) => theme.colors.primaryBomBom};

  min-height: 100svh;
  padding: 32px 20px;

  display: grid;
  gap: 12px;
  align-content: center;
  justify-items: center;

  background: radial-gradient(ellipse at 70% 40%, #fffdf7, #f8f4e9);
  color: #1d282a;
  text-align: center;

  word-break: keep-all;

  svg {
    overflow: visible;
    margin-bottom: 12px;
  }

  @media (prefers-reduced-motion: no-preference) {
    svg > g {
      animation: ${float} 2.4s ease-in-out infinite;
    }

    ellipse {
      animation: ${shadow} 2.4s ease-in-out infinite;
      transform-origin: center;
    }

    svg > path {
      animation: ${sparkle} 2.4s ease-in-out infinite;
    }

    svg > path + path {
      animation-delay: -1.2s;
    }
  }
`;

const Label = styled.span`
  display: flex;
  gap: 12px;
  align-items: center;

  color: #b94300;
  font: ${({ theme }) => theme.fonts.t5Bold};

  &::before,
  &::after {
    width: 40px;
    height: 4px;

    background: repeating-linear-gradient(-45deg, var(--accent) 0 6px, transparent 6px 10px, #587ba1 10px 16px, transparent 16px 20px);

    content: '';
  }
`;

const Message = styled.p`
  font: ${({ theme }) => theme.fonts.t10Bold};
  letter-spacing: -0.045em;

  text-wrap: balance;
`;

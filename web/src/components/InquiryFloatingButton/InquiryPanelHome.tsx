import { Button, ChevronIcon } from '@bombom/shared/ui-web';
import { keyframes } from '@emotion/react';
import styled from '@emotion/styled';
import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import InquiryResponseTimeNotice from '@/components/InquiryResponseTimeNotice/InquiryResponseTimeNotice';
import type { MouseEvent } from 'react';
import SendIcon from '#/assets/svg/send.svg';

interface InquiryPanelHomeProps {
  onStartInquiry: () => void;
  onLeavePanel: (event: MouseEvent<HTMLAnchorElement>) => void;
}

/**
 * 패널을 처음 열었을 때 보여주는 화면이다. 문의를 시작하거나 자주 묻는 질문 화면으로 이동할 수 있다.
 */
const InquiryPanelHome = ({
  onStartInquiry,
  onLeavePanel,
}: InquiryPanelHomeProps) => {
  const { t } = useTranslation();
  return (
    <Container>
      <GreetingCard>
        <Greeting>
          {t('components.inquiry.greeting')}
          <br />
          {t('components.inquiry.greetingDetail')}
        </Greeting>

        <StartButton onClick={onStartInquiry}>
          {t('components.inquiry.start')}
          <SendIcon width={16} height={16} />
        </StartButton>

        <InquiryResponseTimeNotice />
      </GreetingCard>

      {/* FAQ 화면으로 이동하면 플로팅 버튼과 패널이 숨겨지므로 패널을 닫는다 */}
      <FaqLink to="/support" onClick={onLeavePanel}>
        {t('components.inquiry.faq')}
        <ChevronIcon direction="right" width={16} height={16} />
      </FaqLink>
    </Container>
  );
};

export default InquiryPanelHome;

const Container = styled.div`
  padding: 16px;

  display: flex;
  gap: 16px;
  flex: 1;
  flex-direction: column;

  background-color: ${({ theme }) => theme.colors.backgroundHover};

  overflow-y: auto;
`;

const riseIn = keyframes`
  from {
    opacity: 0;
    transform: translateY(16px);
  }

  to {
    opacity: 1;
    transform: none;
  }
`;

/**
 * 패널이 올라온 뒤 안쪽 내용이 하나씩 이어서 올라오도록 시작을 늦춘다.
 * 시작 전에는 숨겨 두고(backwards), 끝난 뒤에는 transform을 남기지 않는다.
 */
const GreetingCard = styled.div`
  padding: 20px;
  border: 1px solid ${({ theme }) => theme.colors.dividers};
  border-radius: 16px;

  display: flex;
  gap: 16px;
  flex-direction: column;

  background-color: ${({ theme }) => theme.colors.white};

  animation: ${riseIn} 0.32s cubic-bezier(0.2, 0.8, 0.2, 1) 0.08s backwards;

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

const Greeting = styled.p`
  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t6Regular};
`;

const StartButton = styled(Button)`
  width: 100%;
  padding: 12px 16px;
  border-radius: 12px;

  font: ${({ theme }) => theme.fonts.t6Bold};
`;

const FaqLink = styled(Link)`
  display: flex;
  gap: 4px;
  align-items: center;
  justify-content: center;

  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t5Regular};

  animation: ${riseIn} 0.32s cubic-bezier(0.2, 0.8, 0.2, 1) 0.16s backwards;

  text-decoration: none;

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

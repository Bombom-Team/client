import { Text, useDevice, Accordion } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useState } from 'react';
import { FAQ_ITEMS } from '../constants/faq';
import { track } from '@/libs/posthog';

const LandingFAQSection = () => {
  const device = useDevice();
  const isMobile = device === 'mobile';
  const [openQuestionId, setOpenQuestionId] = useState<string | null>(null);

  const handleToggle = (questionId: string) => {
    track('faq_toggled', {
      enabled: openQuestionId !== questionId,
      faq_id: FAQ_ITEMS.findIndex((item) => item.id === questionId) + 1,
    });
    setOpenQuestionId((prev) => (prev === questionId ? null : questionId));
  };

  return (
    <Container isMobile={isMobile}>
      <HeaderWrapper>
        <Text as="h3" color="textPrimary" font="t10Bold">
          자주 묻는 질문
        </Text>
        <Text as="p" color="textSecondary" font="t5Regular">
          구독 전에 많이 궁금해하시는 내용을 모아두었어요.
        </Text>
      </HeaderWrapper>

      <AccordionList>
        {FAQ_ITEMS.map(({ id, question, answer }) => {
          const isOpen = openQuestionId === id;

          return (
            <Accordion key={id}>
              <Accordion.Header
                isOpen={isOpen}
                onToggle={() => handleToggle(id)}
              >
                <QuestionWrapper>
                  <Text color="primaryMaeilMail" font="t6Bold">
                    Q.
                  </Text>
                  <Text color="textPrimary" font="t6Bold">
                    {question}
                  </Text>
                </QuestionWrapper>
              </Accordion.Header>

              <Accordion.Content isOpen={isOpen}>
                <Answer>{answer}</Answer>
              </Accordion.Content>
            </Accordion>
          );
        })}
      </AccordionList>
    </Container>
  );
};

export default LandingFAQSection;

const Container = styled.aside<{ isMobile: boolean }>`
  margin: 0 ${({ isMobile }) => (isMobile ? '24px' : '40px')};

  display: flex;
  gap: 20px;
  flex-direction: column;
`;

const HeaderWrapper = styled.div`
  display: flex;
  gap: 8px;
  flex-direction: column;
`;

const AccordionList = styled.div`
  display: flex;
  gap: 12px;
  flex-direction: column;

  & > div {
    overflow: hidden;
    border: 1px solid rgb(0 0 0 / 7%);
    border-radius: 16px;

    background: rgb(255 255 255 / 70%);
  }

  & > div > div:first-of-type {
    padding: 18px 16px;
    border-bottom: none;

    align-items: flex-start;
  }

  & > div > div:last-of-type {
    padding: 0 16px 18px;
    background-color: transparent;
  }
`;

const QuestionWrapper = styled.div`
  display: flex;
  gap: 8px;
  align-items: flex-start;
`;

const Answer = styled.p`
  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t5Regular};
`;

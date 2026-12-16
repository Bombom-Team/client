import { Flex } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { Trans, useTranslation } from 'react-i18next';
import { trackPostHogEvent } from '@/libs/posthog/posthog';
import LinkIcon from '#/assets/svg/link.svg';
import SparklesIcon from '#/assets/svg/sparkles.svg';

const SHARE_EVENT_FORM_URL = 'https://forms.gle/BwUfEcxVYSzwVuTc6';

const EventShareGuide = () => {
  const { t } = useTranslation();
  return (
    <Container>
      <SparklesDecoration>
        <SparklesIcon width={120} height={120} />
      </SparklesDecoration>

      <HeaderWrapper>
        <BadgeBox>
          <BadgeText>BONUS EVENT</BadgeText>
        </BadgeBox>

        <Title>{t('event.share.title')}</Title>
        <Description>{t('event.share.description')}</Description>
      </HeaderWrapper>

      <CardWrapper>
        <PrizeCard>
          <CountBadge>{t('event.share.count')}</CountBadge>

          <PrizeHeaderWrapper>
            <CoffeeVisualBox className="coffee-visual">
              <CoffeeImage
                src="/assets/png/event-coffee.png"
                alt={t('event.share.prizeAlt')}
              />
            </CoffeeVisualBox>

            <div>
              <PrizeName>
                {t('event.share.prizeNameLine1')}
                <br />
                {t('event.share.prizeNameLine2')}
              </PrizeName>
            </div>
          </PrizeHeaderWrapper>

          <StepWrapper>
            <StepRow>
              <StepBadge>STEP 1</StepBadge>
              <StepText>{t('event.share.step1')}</StepText>
            </StepRow>

            <StepRow>
              <StepBadge>STEP 2</StepBadge>
              <StepText>
                <Trans
                  i18nKey="event.share.step2"
                  components={{ highlight: <StepHighlight /> }}
                />
              </StepText>
            </StepRow>

            <StepRow>
              <StepBadge>STEP 3</StepBadge>
              <StepText>{t('event.share.step3')}</StepText>
            </StepRow>
          </StepWrapper>

          <ButtonWrapper>
            <TipText>{t('event.share.tip')}</TipText>
            <ShareButton
              onClick={() => {
                trackPostHogEvent('event_share_form_clicked', {});
              }}
              href={SHARE_EVENT_FORM_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              {t('event.share.submit')}
              <LinkIcon width={24} height={24} />
            </ShareButton>
          </ButtonWrapper>

          <NoticeWrapper direction="column" align="flex-start" gap={8}>
            <NoticeText>{t('event.share.privateExcluded')}</NoticeText>
            <NoticeText>{t('event.share.deadline')}</NoticeText>
          </NoticeWrapper>
        </PrizeCard>
      </CardWrapper>
    </Container>
  );
};

export default EventShareGuide;

const Container = styled.section`
  overflow: hidden;
  position: relative;
  width: 100%;
  padding: 64px 24px;
  border-bottom: 4px solid ${({ theme }) => theme.colors.black};

  background-color: #e1f5fe;
`;

const SparklesDecoration = styled.div`
  position: absolute;
  bottom: 40px;
  left: -20px;

  color: #bfdbfe;

  opacity: 0.3;
  transform: rotate(-12deg);
`;

const HeaderWrapper = styled.div`
  position: relative;
  z-index: ${({ theme }) => theme.zIndex.content};
  margin-bottom: 40px;

  text-align: center;
`;

const BadgeBox = styled.div`
  margin-bottom: 12px;
  padding: 8px 16px;
  border: 2px solid ${({ theme }) => theme.colors.black};
  border-radius: 100px;

  display: inline-block;

  background-color: ${({ theme }) => theme.colors.white};
`;

const BadgeText = styled.span`
  color: #2563eb;
  font: ${({ theme }) => theme.fonts.t7Bold};
`;

const Title = styled.h2`
  color: ${({ theme }) => theme.colors.black};
  font: ${({ theme }) => theme.fonts.t13Bold};
  font-weight: 900;
  line-height: 1.1;
`;

const Description = styled.p`
  margin-top: 8px;

  color: #4b5563;
  font: ${({ theme }) => theme.fonts.t6Bold};
`;

const CardWrapper = styled.div`
  position: relative;
  z-index: ${({ theme }) => theme.zIndex.content};
  width: 100%;
  max-width: 600px;
  margin: 0 auto;
`;

const PrizeCard = styled.div`
  overflow: hidden;
  position: relative;
  width: 100%;
  padding: 32px;
  border: 4px solid ${({ theme }) => theme.colors.black};
  border-radius: 40px;
  box-shadow: 4px 4px 0 0 ${({ theme }) => theme.colors.black};

  background-color: ${({ theme }) => theme.colors.white};
`;

const CountBadge = styled.div`
  position: absolute;
  top: 0;
  right: 0;
  z-index: 20;
  padding: 16px 30px;
  border-bottom: 4px solid ${({ theme }) => theme.colors.black};
  border-left: 4px solid ${({ theme }) => theme.colors.black};

  background-color: #facc15;
  color: ${({ theme }) => theme.colors.black};
  font: ${({ theme }) => theme.fonts.t7Bold};

  border-bottom-left-radius: 36px;
`;

const PrizeHeaderWrapper = styled.div`
  margin-bottom: 32px;

  display: flex;
  flex-direction: column;
  align-items: center;

  text-align: center;
`;

const CoffeeVisualBox = styled.div`
  position: relative;
  width: 150px;
  height: 150px;
  margin-bottom: 12px;

  transition: transform 300ms ease;
`;

const CoffeeImage = styled.img`
  width: 100px;
  height: auto;
  margin-bottom: 20px;
`;

const PrizeName = styled.h3`
  color: ${({ theme }) => theme.colors.black};
  font: ${({ theme }) => theme.fonts.t11Bold};
  font-weight: 900;
`;

const StepWrapper = styled.div`
  margin-bottom: 32px;
  padding: 20px 24px;
  border: 2px dashed #bfdbfe;
  border-radius: 24px;

  display: flex;
  gap: 16px;
  flex-direction: column;

  background-color: rgb(239 246 255 / 50%);
`;

const StepRow = styled.div`
  display: flex;
  gap: 12px;
  align-items: flex-start;
`;

const StepBadge = styled.div`
  margin-top: 2px;
  padding: 4px 8px;
  border-radius: 8px;

  flex-shrink: 0;

  background-color: ${({ theme }) => theme.colors.black};
  color: ${({ theme }) => theme.colors.white};
  font: ${({ theme }) => theme.fonts.t1Bold};
`;

const StepText = styled.p`
  font: ${({ theme }) => theme.fonts.t6Regular};
`;

const StepHighlight = styled.span`
  color: #2563eb;
  text-decoration: underline;
`;

const ButtonWrapper = styled.div`
  position: relative;
`;

const TipText = styled.p`
  margin-bottom: 20px;

  color: ${({ theme }) => theme.colors.error};
  font: ${({ theme }) => theme.fonts.t7Bold};
  text-align: center;
`;

const ShareButton = styled.a`
  width: 100%;
  padding: 20px;
  border: 4px solid ${({ theme }) => theme.colors.black};
  border-radius: 16px;
  box-shadow: 0 2px 0 0 ${({ theme }) => theme.colors.black};

  display: flex;
  gap: 12px;
  align-items: center;
  justify-content: center;

  background-color: #2962ff;
  color: ${({ theme }) => theme.colors.white};
  font: ${({ theme }) => theme.fonts.t10Bold};
  font-weight: 900;

  transition: all 200ms ease;

  &:hover {
    box-shadow: none;
    transform: translateY(4px);
  }
`;

const NoticeWrapper = styled(Flex)`
  width: 100%;
  padding-top: 24px;
`;

const NoticeText = styled.p`
  color: #9ca3af;
  font: ${({ theme }) => theme.fonts.t5Regular};
  font-weight: 500;
  text-align: left;
`;

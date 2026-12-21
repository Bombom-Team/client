import styled from '@emotion/styled';
import { Link } from '@tanstack/react-router';
import { Trans, useTranslation } from 'react-i18next';
import guideSubscribe1 from '#/assets/gif/guide_subscribe_1.gif';
import guideSubscribe2 from '#/assets/gif/guide_subscribe_2.gif';
import guideSubscribe3 from '#/assets/gif/guide_subscribe_3.gif';

export default function GuideMail1() {
  const { t } = useTranslation();

  return (
    <Container>
      <HeaderBox>
        <HeaderTag>{t('guide.tag')}</HeaderTag>
        <HeaderTitle>{t('guide.subscribe.headerTitle')}</HeaderTitle>
        <HeaderDescription>
          <Trans i18nKey="guide.subscribe.headerDescription" />
        </HeaderDescription>
      </HeaderBox>

      <SectionTitle>{t('guide.subscribe.browseTitle')}</SectionTitle>
      <TipBox>
        <TipText>
          <Trans i18nKey="guide.subscribe.browseText" />
        </TipText>
      </TipBox>

      <WarningBox>
        <WarningTitle>{t('guide.warning')}</WarningTitle>
        <WarningDescription>
          {t('guide.subscribe.browseWarning')}
        </WarningDescription>
      </WarningBox>

      <SectionTitle>{t('guide.subscribe.pageTitle')}</SectionTitle>
      <BodyText>
        <Trans i18nKey="guide.subscribe.pageText" />
      </BodyText>
      <Image
        src={guideSubscribe1}
        alt={t('guide.subscribe.imageAlt', { step: 1 })}
      />

      <WarningBox>
        <WarningTitle>{t('guide.warning')}</WarningTitle>
        <WarningDescription>
          {t('guide.subscribe.pageWarning')}
        </WarningDescription>
      </WarningBox>

      <SectionTitle>{t('guide.subscribe.pasteTitle')}</SectionTitle>
      <BodyText>
        <Trans i18nKey="guide.subscribe.pasteText" />
      </BodyText>
      <Image
        src={guideSubscribe2}
        alt={t('guide.subscribe.imageAlt', { step: 2 })}
      />

      <SectionTitle>{t('guide.subscribe.doneTitle')}</SectionTitle>
      <BodyText>{t('guide.subscribe.doneText')}</BodyText>
      <Image
        src={guideSubscribe3}
        alt={t('guide.subscribe.imageAlt', { step: 3 })}
      />

      <WarningBox>
        <WarningTitle>{t('guide.warning')}</WarningTitle>
        <WarningDescription>
          <Trans i18nKey="guide.subscribe.doneWarning" />
        </WarningDescription>
      </WarningBox>

      <ButtonWrapper>
        <SubscribeLink to="/">{t('guide.subscribe.cta')}</SubscribeLink>
      </ButtonWrapper>
    </Container>
  );
}

const Container = styled.div`
  max-width: 680px;
  margin: 0 auto;
  padding: 24px 0;

  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t6Regular};
`;

const HeaderBox = styled.div`
  margin-bottom: 20px;
  padding: 20px 18px;
  border: 1px solid #ffedd5;
  border-radius: 16px;

  background: #fff7ed;
`;

const HeaderTag = styled.div`
  margin-bottom: 6px;

  color: ${({ theme }) => theme.colors.primaryBomBom};
  font: ${({ theme }) => theme.fonts.t5Regular};
`;

const HeaderTitle = styled.h1`
  margin: 0 0 10px;

  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t10Bold};
`;

const HeaderDescription = styled.p`
  margin: 0;

  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t6Regular};
`;

const SectionTitle = styled.h2`
  margin: 24px 0 12px;

  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t7Bold};
`;

const TipBox = styled.div`
  margin-bottom: 16px;
  padding-left: 16px;
  border-left: 4px solid ${({ theme }) => theme.colors.primaryBomBom};
`;

const TipText = styled.p`
  margin: 0 0 8px;

  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t6Regular};
`;

const WarningBox = styled.div`
  margin-bottom: 16px;
  padding: 12px;
  border: 1px solid #fbbf24;
  border-radius: 8px;

  background: #fef3c7;
`;

const WarningTitle = styled.strong`
  display: block;

  color: #92400e;
  font: ${({ theme }) => theme.fonts.t5Regular};
`;

const WarningDescription = styled.span`
  color: #451a03;
  font: ${({ theme }) => theme.fonts.t6Regular};
`;

const BodyText = styled.p`
  margin: 0 0 12px;

  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t6Regular};
`;

const Image = styled.img`
  width: 640px;
  max-width: 100%;
  margin: 8px 0 16px;
  border-radius: 4px;

  display: block;
`;

const ButtonWrapper = styled.div`
  margin: 24px 0 8px;
  text-align: center;
`;

const SubscribeLink = styled(Link)`
  padding: 11px 16px;
  border-radius: 999px;

  display: inline-block;

  background: ${({ theme }) => theme.colors.primaryBomBom};
  color: ${({ theme }) => theme.colors.white};
  font: ${({ theme }) => theme.fonts.t6Regular};

  &:hover {
    opacity: 0.9;
    transition: 0.15s ease-in-out;
  }
`;

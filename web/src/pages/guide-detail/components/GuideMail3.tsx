import styled from '@emotion/styled';
import { Trans, useTranslation } from 'react-i18next';

export default function GuideMail3() {
  const { t } = useTranslation();

  return (
    <Container>
      <HeaderBox>
        <HeaderTag>{t('guide.tag')}</HeaderTag>
        <HeaderTitle>{t('guide.highlight.headerTitle')}</HeaderTitle>
        <HeaderDescription>
          <Trans i18nKey="guide.highlight.intro" />
        </HeaderDescription>
      </HeaderBox>

      <SectionTitle>{t('guide.highlight.overviewTitle')}</SectionTitle>
      <BodyText>
        <Trans i18nKey="guide.highlight.intro" />
      </BodyText>

      <SectionTitle>{t('guide.highlight.createTitle')}</SectionTitle>
      <HighlightBox>
        <BodyTextSub>
          <Trans i18nKey="guide.highlight.createText" />
        </BodyTextSub>

        <Center>
          <Video
            autoPlay
            loop
            muted
            playsInline
            src="/assets/mp4/guide_highlight.mp4"
          />
        </Center>

        <SuccessBox>
          <SuccessIcon>✅</SuccessIcon>
          <SuccessText>
            <Trans i18nKey="guide.highlight.createDone" />
          </SuccessText>
        </SuccessBox>
      </HighlightBox>

      <SectionTitle>{t('guide.highlight.memoTitle')}</SectionTitle>
      <HighlightBox>
        <BodyTextSub>
          <Trans i18nKey="guide.highlight.memoText" />
        </BodyTextSub>

        <Center>
          <Video
            autoPlay
            loop
            muted
            playsInline
            src="/assets/mp4/guide_memo.mp4"
          />
        </Center>
      </HighlightBox>

      <SectionTitle>{t('guide.highlight.collectTitle')}</SectionTitle>
      <TipBox>
        <TipText>
          <Trans i18nKey="guide.highlight.collectPath" />
        </TipText>
      </TipBox>

      <List>
        <ListItem>
          <Trans i18nKey="guide.highlight.collectHighlight" />
        </ListItem>
        <ListItem>
          <Trans i18nKey="guide.highlight.collectMemo" />
        </ListItem>
      </List>

      <DashedBox>
        <Video
          autoPlay
          loop
          muted
          playsInline
          src="/assets/mp4/guide_quick_menu.mp4"
        />
      </DashedBox>

      <InfoBox>
        <InfoTitle>{t('guide.highlight.tipTitle')}</InfoTitle>
        <InfoText>
          <Trans i18nKey="guide.highlight.tipText" />
        </InfoText>
      </InfoBox>
    </Container>
  );
}

const Container = styled.div`
  max-width: 680px;
  margin: 0 auto;
  padding: 24px 20px;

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

const BodyText = styled.p`
  margin: 0 0 16px;

  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t6Regular};
`;

const BodyTextSub = styled.p`
  margin: 0 0 16px;

  color: #475569;
  font: ${({ theme }) => theme.fonts.t5Regular};
`;

const HighlightBox = styled.div`
  margin-bottom: 20px;
  padding: 20px;
  border: 1px solid #e2e8f0;
  border-radius: 12px;

  background: #f8fafc;
`;

const SuccessBox = styled.div`
  padding: 12px;
  border: 1px solid #bbf7d0;
  border-radius: 8px;

  display: flex;
  align-items: center;

  background: #ecfdf5;
`;

const SuccessIcon = styled.span`
  color: #059669;
  font-size: 1rem;
`;

const SuccessText = styled.span`
  margin-left: 8px;

  color: #065f46;
  font: ${({ theme }) => theme.fonts.t5Regular};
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

const List = styled.ul`
  margin: 0 0 20px 18px;
  padding: 0;

  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t6Regular};
`;

const ListItem = styled.li`
  margin: 8px 0;
`;

const DashedBox = styled.div`
  margin-bottom: 20px;
  padding: 12px;
  border: 2px dashed #cbd5e1;
  border-radius: 8px;

  background: #f1f5f9;
  color: #64748b;
  font: ${({ theme }) => theme.fonts.t5Regular};
  text-align: center;
`;

const InfoBox = styled.div`
  margin: 20px 0;
  padding: 16px;
  border: 1px solid #bae6fd;
  border-radius: 12px;

  background: #f0f9ff;
`;

const InfoTitle = styled.div`
  margin-bottom: 8px;

  color: #0369a1;
  font: ${({ theme }) => theme.fonts.t6Bold};
`;

const InfoText = styled.p`
  margin: 0;

  color: #0284c7;
  font: ${({ theme }) => theme.fonts.t5Regular};
`;

const Video = styled.video`
  width: 100%;
  height: auto;
  max-width: 100%;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
`;

const Center = styled.div`
  margin-bottom: 12px;
  text-align: center;
`;

import { useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { createFileRoute } from '@tanstack/react-router';
import { t } from 'i18next';
import { Trans, useTranslation } from 'react-i18next';
import MobileDetailHeader from '@/components/Header/MobileDetailHeader';
import { MOBILE_HORIZONTAL_PADDING } from '@/components/PageLayout/PageLayout.constants';
import type { Device } from '@bombom/shared/ui-web';

const PRIVACY_EMAIL = 'attractionmanager@gmail.com';

export const Route = createFileRoute('/privacy-policy')({
  validateSearch: (search: { from?: string }) => ({
    from: search.from === 'signup' ? 'signup' : undefined,
  }),
  head: () => ({
    meta: [
      {
        title: t('meta.title.privacyPolicy'),
      },
    ],
  }),
  component: PrivacyPolicyPage,
});

function PrivacyPolicyPage() {
  const { t } = useTranslation();
  // 번역 문구의 <strong>, <mail> 태그를 렌더링할 요소
  const transComponents = {
    strong: <strong />,
    mail: <MailLink href={`mailto:${PRIVACY_EMAIL}`} />,
  };
  const device = useDevice();
  const { from } = Route.useSearch();
  const isMobile = device === 'mobile';
  const isPC = device === 'pc';
  const shouldShowHeader = isMobile && from !== 'signup';

  return (
    <Container device={device} shouldShowHeader={shouldShowHeader}>
      {shouldShowHeader && <MobileDetailHeader />}
      <ContentWrapper isPC={isPC}>
        <Title isPC={isPC}>{t('privacyPolicy.title')}</Title>
        <Body>
          <Intro>
            <Trans i18nKey="privacyPolicy.intro" components={transComponents} />
          </Intro>

          <Section>
            <SectionTitle isPC={isPC}>
              {t('privacyPolicy.collection.title')}
            </SectionTitle>
            <Paragraph>{t('privacyPolicy.collection.intro')}</Paragraph>
            <List>
              <li>{t('privacyPolicy.collection.items.ip')}</li>
              <li>{t('privacyPolicy.collection.items.pages')}</li>
              <li>{t('privacyPolicy.collection.items.duration')}</li>
              <li>{t('privacyPolicy.collection.items.device')}</li>
            </List>
            <Paragraph>{t('privacyPolicy.collection.location')}</Paragraph>
            <List>
              <li>{t('privacyPolicy.collection.purposes.personalization')}</li>
              <li>{t('privacyPolicy.collection.purposes.analytics')}</li>
              <li>{t('privacyPolicy.collection.purposes.thirdParty')}</li>
            </List>
            <Paragraph>{t('privacyPolicy.collection.contact')}</Paragraph>
            <Paragraph>{t('privacyPolicy.collection.personal')}</Paragraph>
          </Section>

          <Section>
            <SectionTitle isPC={isPC}>
              {t('privacyPolicy.thirdParty.title')}
            </SectionTitle>
            <Paragraph>{t('privacyPolicy.thirdParty.intro')}</Paragraph>
            <List>
              <li>{t('privacyPolicy.thirdParty.items.legal')}</li>
              <li>{t('privacyPolicy.thirdParty.items.safety')}</li>
              <li>{t('privacyPolicy.thirdParty.items.trusted')}</li>
            </List>
          </Section>

          <Section>
            <SectionTitle isPC={isPC}>
              {t('privacyPolicy.optOut.title')}
            </SectionTitle>
            <Paragraph>{t('privacyPolicy.optOut.stop')}</Paragraph>
            <Paragraph>
              <Trans
                i18nKey="privacyPolicy.optOut.retention"
                components={transComponents}
              />
            </Paragraph>
          </Section>

          <Section>
            <SectionTitle isPC={isPC}>
              {t('privacyPolicy.children.title')}
            </SectionTitle>
            <Paragraph>{t('privacyPolicy.children.noCollection')}</Paragraph>
            <Paragraph>
              <Trans
                i18nKey="privacyPolicy.children.contact"
                components={transComponents}
              />
            </Paragraph>
          </Section>

          <Section>
            <SectionTitle isPC={isPC}>
              {t('privacyPolicy.changes.title')}
            </SectionTitle>
            <Paragraph>{t('privacyPolicy.changes.updates')}</Paragraph>
            <Paragraph>
              <Trans
                i18nKey="privacyPolicy.changes.effective"
                components={transComponents}
              />
            </Paragraph>
          </Section>

          <Section>
            <SectionTitle isPC={isPC}>
              {t('privacyPolicy.deletion.title')}
            </SectionTitle>
            <Paragraph>{t('privacyPolicy.deletion.intro')}</Paragraph>
            <List>
              <li>{t('privacyPolicy.deletion.items.how')}</li>
              <li>{t('privacyPolicy.deletion.items.timing')}</li>
              <li>
                <Trans
                  i18nKey="privacyPolicy.deletion.items.help"
                  components={transComponents}
                />
              </li>
            </List>
          </Section>

          <Section>
            <SectionTitle isPC={isPC}>
              {t('privacyPolicy.contact.title')}
            </SectionTitle>
            <Paragraph>
              <Trans
                i18nKey="privacyPolicy.contact.text"
                components={transComponents}
              />
            </Paragraph>
          </Section>
        </Body>
      </ContentWrapper>
    </Container>
  );
}

const Container = styled.main<{ device: Device; shouldShowHeader: boolean }>`
  width: 100%;
  min-height: 100dvh;
  padding: ${({ device, shouldShowHeader, theme }) => {
    if (device === 'mobile') {
      const topPadding = shouldShowHeader
        ? `calc(${theme.heights.headerMobile} + ${theme.safeArea.top} + ${MOBILE_HORIZONTAL_PADDING}px)`
        : `calc(${theme.safeArea.top} + ${MOBILE_HORIZONTAL_PADDING}px)`;

      return `${topPadding} ${MOBILE_HORIZONTAL_PADDING}px 80px`;
    }

    return '80px 20px';
  }};

  background-color: ${({ theme }) => theme.colors.white};
`;

// 모바일은 마이페이지에서 들어가는 화면들과 제목 아래 간격(20px)을 맞춘다
const ContentWrapper = styled.article<{ isPC: boolean }>`
  width: min(100%, 840px);
  margin: 0 auto;

  display: flex;
  gap: ${({ isPC }) => (isPC ? 32 : 20)}px;
  flex-direction: column;

  word-break: keep-all;
`;

const Body = styled.div`
  display: flex;
  gap: 32px;
  flex-direction: column;
`;

// 모바일은 마이페이지에서 들어오는 다른 화면과 같은 제목 크기를 쓴다
const Title = styled.h1<{ isPC: boolean }>`
  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ isPC, theme }) => (isPC ? theme.fonts.t12Bold : theme.fonts.t9Bold)};
`;

const Intro = styled.p`
  margin: 0;

  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t6Regular};
  line-height: 1.8;
`;

const Section = styled.section`
  display: flex;
  gap: 12px;
  flex-direction: column;
`;

// 모바일은 페이지 제목(t9)보다 한 단계 작게 둔다
const SectionTitle = styled.h2<{ isPC: boolean }>`
  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ isPC, theme }) => (isPC ? theme.fonts.t9Bold : theme.fonts.t7Bold)};
`;

const Paragraph = styled.p`
  margin: 0;

  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t5Regular};
  line-height: 1.8;
`;

const List = styled.ul`
  margin: 0;
  padding-left: 20px;

  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t5Regular};
  line-height: 1.8;
`;

const MailLink = styled.a`
  margin: 0 4px;

  color: ${({ theme }) => theme.colors.primaryBomBom};

  text-decoration: underline;
`;

import { useScrollVisible, useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { observeExposure } from '@/libs/posthog/exposure';
import { trackPostHogEvent } from '@/libs/posthog/posthog';
import type { Device } from '@bombom/shared/ui-web';
import careet from '#/assets/avif/careet.avif';
import dailybyte from '#/assets/avif/dailybyte.avif';
import geeknews from '#/assets/avif/geeknews.avif';
import kkatalog from '#/assets/avif/kkatalog.avif';
import newneek from '#/assets/avif/newneek.avif';
import nyt from '#/assets/avif/nyt.avif';

const newsletters = [
  {
    nameKey: 'newneek',
    category: 'trend',
    imageSource: newneek,
    descriptionKey: 'newneek',
  },
  {
    name: 'Daily Byte',
    category: 'business',
    imageSource: dailybyte,
    descriptionKey: 'dailybyte',
  },
  {
    nameKey: 'careet',
    category: 'trend',
    imageSource: careet,
    descriptionKey: 'careet',
  },
  {
    nameKey: 'kkatalog',
    category: 'trend',
    imageSource: kkatalog,
    descriptionKey: 'kkatalog',
  },
  {
    nameKey: 'geeknews',
    category: 'tech',
    imageSource: geeknews,
    descriptionKey: 'geeknews',
  },
  {
    name: 'NYT',
    category: 'trend',
    imageSource: nyt,
    // 원문이 영어라 번역하지 않는다
    description:
      'Clocking in at over 17 million readers, The NYT’s The Morning is the most popular newsletter in the world to date. Make sense of the day’s news and ideas. Times journalists guide you through what’s happening — and why it matters.',
  },
] as const;

const LandingPopularNewsletters = () => {
  const { t } = useTranslation();
  const device = useDevice();
  const { visibleRef, isVisible } = useScrollVisible(0.4);

  return (
    <Container ref={visibleRef} device={device}>
      <TitleWrapper
        ref={observeExposure('landing_section_viewed', { section: 'popular' })}
      >
        <Title>{t('landing.popular.title')}</Title>
        <Subtitle device={device}>{t('landing.popular.description')}</Subtitle>
      </TitleWrapper>
      <NewslettersGrid device={device}>
        {newsletters.map((newsletter, index) => {
          const name =
            'nameKey' in newsletter
              ? t(`landing.popular.names.${newsletter.nameKey}`)
              : newsletter.name;

          return (
            <NewsletterCard
              ref={observeExposure('newsletter_impression', {
                section: 'landing',
                position: index + 1,
              })}
              key={newsletter.imageSource}
              isVisible={isVisible}
              device={device}
              index={index}
            >
              <NewsletterInfoHeader>
                <NewsletterThumbnail
                  src={newsletter.imageSource}
                  alt={name}
                  device={device}
                />
                <NewsletterCategory>
                  {t(`landing.popular.categories.${newsletter.category}`)}
                </NewsletterCategory>
              </NewsletterInfoHeader>
              <NewsletterName>{name}</NewsletterName>
              <NewsletterDescription>
                {'descriptionKey' in newsletter
                  ? t(
                      `landing.popular.newsletters.${newsletter.descriptionKey}`,
                    )
                  : newsletter.description}
              </NewsletterDescription>
            </NewsletterCard>
          );
        })}
      </NewslettersGrid>
      <RecommendPageLink
        onClick={() => {
          trackPostHogEvent('landing_cta_clicked', { section: 'popular' });
        }}
        to="/"
        device={device}
      >
        {t('landing.popular.viewAll')}
      </RecommendPageLink>
    </Container>
  );
};

export default LandingPopularNewsletters;

const Container = styled.section<{ device: Device }>`
  width: 100%;
  max-width: ${({ device }) => (device === 'mobile' ? '400px' : '960px')};

  display: flex;
  gap: ${({ device }) => (device === 'mobile' ? '40px' : '60px')};
  flex-direction: column;
  align-items: center;
  justify-content: center;
`;

const TitleWrapper = styled.div`
  display: flex;
  gap: 8px;
  flex-direction: column;
  align-items: center;
  justify-content: center;
`;

const Title = styled.h2`
  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t13Bold};
  text-align: center;
`;

const Subtitle = styled.p<{ device: Device }>`
  color: ${({ theme }) => theme.colors.textTertiary};
  font: ${({ device, theme }) =>
    device === 'mobile' ? theme.fonts.t6Regular : theme.fonts.t7Regular};
  text-align: center;
`;

const NewslettersGrid = styled.div<{ device: Device }>`
  width: 100%;

  display: grid;
  gap: ${({ device }) => (device === 'mobile' ? '12px' : '16px')};

  grid-template-columns: ${({ device }) =>
    device === 'mobile' ? 'repeat(2, 1fr)' : 'repeat(3, 1fr)'};
`;

const NewsletterCard = styled.div<{
  device: Device;
  isVisible: boolean;
  index: number;
}>`
  min-width: 0;
  padding: ${({ device }) => (device === 'mobile' ? '20px' : '24px')};
  border-radius: 16px;
  box-shadow: 0 4px 12px rgb(0 0 0 / 8%);

  display: flex;
  gap: ${({ device }) => (device === 'mobile' ? '4px' : '8px')};
  flex-direction: column;
  align-items: stretch;

  background: ${({ theme }) => theme.colors.white};

  opacity: 0;

  transform: translate3d(0, 40px, 0);

  ${({ isVisible, index }) =>
    isVisible &&
    `
    animation: fade-in-up 0.6s ease forwards;
    animation-delay: ${index * 0.1}s;
  `}

  @keyframes fade-in-up {
    to {
      opacity: 1;
      transform: translate3d(0, 0, 0);
    }
  }
`;

const NewsletterInfoHeader = styled.div`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
`;

const NewsletterCategory = styled.div`
  padding: 4px 8px;
  border-radius: 12px;

  background-color: ${({ theme }) => theme.colors.primaryInfo};
  color: ${({ theme }) => theme.colors.primaryBomBom};
  font: ${({ theme }) => theme.fonts.t3Regular};
`;

const NewsletterThumbnail = styled.img<{ device: Device }>`
  width: ${({ device }) => (device === 'mobile' ? '40px' : '48px')};
  height: ${({ device }) => (device === 'mobile' ? '40px' : '48px')};
  border-radius: 8px;

  display: flex;
  align-items: center;
  justify-content: center;
`;

const NewsletterName = styled.h3`
  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t7Bold};
`;

const NewsletterDescription = styled.p`
  overflow: hidden;

  color: ${({ theme }) => theme.colors.textTertiary};
  font: ${({ theme }) => theme.fonts.t5Regular};
  white-space: nowrap;

  text-overflow: ellipsis;
`;

const RecommendPageLink = styled(Link)<{ device: Device }>`
  padding: ${({ device }) => (device === 'mobile' ? '12px 24px' : '16px 32px')};
  border-radius: 12px;
  box-shadow: 0 4px 12px rgb(0 0 0 / 8%);

  display: flex;
  gap: 8px;
  align-items: center;
  justify-content: center;

  background-color: ${({ theme }) => theme.colors.white};
  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t6Regular};

  cursor: pointer;
  text-decoration: none;
  transition:
    box-shadow 0.3s ease,
    transform 0.3s ease,
    background-color 0.3s ease;

  &:hover {
    box-shadow: 0 6px 16px rgb(0 0 0 / 12%);

    background-color: ${({ theme }) => theme.colors.disabledBackground};

    transform: translateY(-2px);
  }
`;

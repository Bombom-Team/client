import { useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useTranslation } from 'react-i18next';
import ImageWithFallback from '@/components/ImageWithFallback/ImageWithFallback';
import { observeExposure } from '@/libs/posthog/exposure';
import FeatureContent from '@/pages/landing/components/FeatureContent';
import type { Device } from '@bombom/shared/ui-web';
import highlight from '#/assets/avif/highlight.avif';
import navBar from '#/assets/avif/nav-bar.avif';
import newslettersCategory from '#/assets/avif/newsletters-category.avif';
import notification from '#/assets/avif/notification.avif';
import recommendNewsletters from '#/assets/avif/recommend-newsletters.avif';
import todayNewsletters from '#/assets/avif/today-newsletters.avif';
import BellIcon from '#/assets/svg/bell.svg';
import CompassIcon from '#/assets/svg/compass.svg';
import EditIcon from '#/assets/svg/edit.svg';
import MailIcon from '#/assets/svg/mail.svg';

const LandingFeatures = () => {
  const { t } = useTranslation();
  const device = useDevice();

  return (
    <Container
      ref={observeExposure('landing_section_viewed', { section: 'features' })}
      device={device}
    >
      <FeatureContent
        Icon={CompassIcon}
        title={t('landing.features.discover.title')}
        description={
          <>
            <p>{t('landing.features.discover.line1')}</p>
            <p>{t('landing.features.discover.line2')}</p>
          </>
        }
        previewComponent={
          <MultipleImageWrapper>
            <img
              src={recommendNewsletters}
              alt={t('landing.features.discover.imageAlt')}
              width={360}
            />
            <CategoryImage
              src={newslettersCategory}
              alt={t('landing.features.discover.categoryAlt')}
            />
          </MultipleImageWrapper>
        }
        componentPosition="right"
      />
      <FeatureContent
        Icon={MailIcon}
        title={t('landing.features.archive.title')}
        description={
          <>
            <p>{t('landing.features.archive.line1')}</p>
            <p>{t('landing.features.archive.line2')}</p>
            <p>{t('landing.features.archive.line3')}</p>
          </>
        }
        previewComponent={
          <MultipleImageWrapper>
            <img
              src={todayNewsletters}
              alt={t('landing.features.archive.imageAlt')}
            />
            <NavBarImage
              src={navBar}
              alt={t('landing.features.archive.navAlt')}
            />
          </MultipleImageWrapper>
        }
        componentPosition="left"
      />
      <FeatureContent
        Icon={EditIcon}
        title={t('landing.features.note.title')}
        description={
          <>
            <p>{t('landing.features.note.line1')}</p>
            <p>{t('landing.features.note.line2')}</p>
          </>
        }
        previewComponent={
          <img src={highlight} alt={t('landing.features.note.imageAlt')} />
        }
        componentPosition="right"
      />
      <FeatureContent
        Icon={BellIcon}
        title={t('landing.features.notification.title')}
        description={
          <>
            <p>{t('landing.features.notification.line1')}</p>
            <p>{t('landing.features.notification.line2')}</p>
            <p>{t('landing.features.notification.line3')}</p>
          </>
        }
        previewComponent={
          <img
            src={notification}
            alt={t('landing.features.notification.imageAlt')}
          />
        }
        componentPosition="left"
      />
    </Container>
  );
};

export default LandingFeatures;

const Container = styled.section<{ device: Device }>`
  width: 100%;
  max-width: ${({ device }) => {
    if (device === 'mobile') return '400px';
    return device === 'tablet' ? '760px' : '1084px';
  }};

  display: flex;
  gap: ${({ device }) => (device === 'mobile' ? '84px' : '168px')};
  flex-direction: column;
`;

const MultipleImageWrapper = styled.div`
  position: relative;
`;

const CategoryImage = styled(ImageWithFallback)`
  position: absolute;
  top: 44%;
  left: 50%;
  width: 160px;
  border-radius: 16px;

  filter: drop-shadow(0 10px 15px rgb(0 0 0 / 10%))
    drop-shadow(0 4px 6px rgb(0 0 0 / 10%));

  transform: translate(-50%, -50%);
`;

const NavBarImage = styled(ImageWithFallback)`
  position: absolute;
  top: 80%;
  left: 50%;
  width: 160px;
  border-radius: 16px;

  filter: drop-shadow(0 10px 15px rgb(0 0 0 / 10%))
    drop-shadow(0 4px 6px rgb(0 0 0 / 10%));

  transform: translate(-50%, -50%);
`;

import { Flex, useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useTranslation } from 'react-i18next';
import {
  PC_CONTENT_MAX_WIDTH,
  PC_HORIZONTAL_PADDING,
} from '@/components/PageLayout/PageLayout.constants';
import { INSTAGRAM_URL } from '@/constants/socialLinks';
import type { Device } from '@bombom/shared/ui-web';
import InstagramIcon from '#/assets/svg/instagram.svg';
import TistoryIcon from '#/assets/svg/tistory.svg';
import YoutubeIcon from '#/assets/svg/youtube.svg';

const BlogFooter = () => {
  const { t } = useTranslation();
  const device = useDevice();

  return (
    <Container device={device}>
      <FooterWrapper device={device}>
        <Flex gap={device === 'mobile' ? 4 : 8} direction="column">
          <LogoText>{t('blog.footerLogo')}</LogoText>
          <Description>{t('blog.footerDescription')}</Description>
        </Flex>

        <Flex
          gap={16}
          direction="column"
          align={device === 'mobile' ? 'flex-start' : 'flex-end'}
        >
          <Flex
            gap={device === 'mobile' ? 20 : 24}
            align="center"
            justify={device === 'mobile' ? 'flex-start' : 'center'}
          >
            <SocialLink
              href="https://bombom-newsletter.tistory.com/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Tistory"
            >
              <TistoryIcon
                width={device === 'mobile' ? 20 : 24}
                height={device === 'mobile' ? 20 : 24}
              />
            </SocialLink>
            <SocialLink
              href="https://youtube.com/channel/UCKvpDtCispdhOXQfGopKLeQ?si=3APz7gYrHv7JQ8uX"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="YouTube"
            >
              <YoutubeIcon
                width={device === 'mobile' ? 24 : 28}
                height={device === 'mobile' ? 24 : 28}
              />
            </SocialLink>
            <SocialLink
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
            >
              <InstagramIcon
                width={device === 'mobile' ? 20 : 24}
                height={device === 'mobile' ? 20 : 24}
              />
            </SocialLink>
          </Flex>
          <Copyright>© 2026 BOMBOM. ALL RIGHTS RESERVED.</Copyright>
        </Flex>
      </FooterWrapper>
    </Container>
  );
};

export default BlogFooter;

const Container = styled.footer<{ device: Device }>`
  width: 100%;
  padding: ${({ device }) => {
    if (device === 'mobile') return '32px 16px';
    if (device === 'tablet') return '48px 40px';
    return `48px ${PC_HORIZONTAL_PADDING}px`;
  }};
  border-top: 1px solid ${({ theme }) => theme.colors.dividers};

  background-color: ${({ theme }) => theme.colors.white};
`;

const FooterWrapper = styled.div<{ device: Device }>`
  max-width: ${PC_CONTENT_MAX_WIDTH}px;
  margin: 0 auto;

  display: flex;
  gap: ${({ device }) => (device === 'mobile' ? '32px' : '0')};
  flex-direction: ${({ device }) => (device === 'mobile' ? 'column' : 'row')};
  align-items: flex-start;
  justify-content: space-between;
`;

const LogoText = styled.h3`
  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t6SemiBold};
`;

const Description = styled.p`
  margin: 0;

  color: ${({ theme }) => theme.colors.textTertiary};
  font: ${({ theme }) => theme.fonts.t3Regular};
  line-height: 1.75;
`;

const SocialLink = styled.a`
  display: flex;
  align-items: center;
  justify-content: center;

  transition: all 0.2s ease;

  svg {
    display: block;

    color: ${({ theme }) => theme.colors.icons};

    fill: ${({ theme }) => theme.colors.icons};
  }

  &:hover {
    opacity: 0.7;
  }
`;

const Copyright = styled.span`
  color: ${({ theme }) => theme.colors.textTertiary};
  font: ${({ theme }) => theme.fonts.t3Regular};
  letter-spacing: 0.0625rem;
`;

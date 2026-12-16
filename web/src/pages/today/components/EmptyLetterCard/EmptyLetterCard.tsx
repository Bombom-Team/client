import styled from '@emotion/styled';
import { Link } from '@tanstack/react-router';

import { useTranslation } from 'react-i18next';
import ArrowIcon from '@/components/icons/ArrowIcon';
import { trackPostHogEvent } from '@/libs/posthog/posthog';
import { useTrackedView } from '@/libs/posthog/useTrackedView';
import CompassIcon from '#/assets/svg/compass.svg';
import PostboxIcon from '#/assets/svg/postbox.svg';

interface EmptyLetterCardProps {
  title: string;
}

function EmptyLetterCard({ title }: EmptyLetterCardProps) {
  const { t } = useTranslation();
  useTrackedView('screen_state_viewed', { state: 'empty' });

  return (
    <Container>
      <PostboxIconWrapper>
        <PostboxIcon width={160} height={160} />
      </PostboxIconWrapper>

      <EmptyTitle>{title}</EmptyTitle>

      <DescriptionWrapper>
        <Lead>{t('today.emptyCard.lead')}</Lead>
        <Support>{t('today.emptyCard.support')}</Support>
      </DescriptionWrapper>

      <LinkButton
        to="/"
        onClick={() =>
          trackPostHogEvent('navigation_clicked', {
            section: 'recommended',
            location: 'empty',
            trigger: 'link',
          })
        }
      >
        <CompassIcon width={16} height={16} />
        {t('today.emptyCard.recommendLink')}
        <StyledArrowIcon direction="right" />
      </LinkButton>
    </Container>
  );
}

export default EmptyLetterCard;

const Container = styled.section`
  width: 100%;

  display: flex;
  gap: 22px;
  flex-direction: column;
  align-items: center;
  justify-content: center;
`;

const PostboxIconWrapper = styled.div`
  padding: 46px;
`;

const EmptyTitle = styled.h2`
  background: linear-gradient(90deg, #181818 0%, #f96 100%);
  background-clip: text;
  font: ${({ theme }) => theme.fonts.t13Bold};
  text-align: center;

  -webkit-text-fill-color: transparent;
`;

const DescriptionWrapper = styled.div`
  display: flex;
  gap: 8px;
  flex-direction: column;
`;

const Lead = styled.p`
  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t5Regular};
  text-align: center;
`;

const Support = styled.p`
  color: ${({ theme }) => theme.colors.textTertiary};
  font: ${({ theme }) => theme.fonts.t3Regular};
  text-align: center;
`;

const LinkButton = styled(Link)`
  padding: 10px 12px;
  border-radius: 12px;

  display: flex;
  gap: 4px;
  align-items: center;
  justify-content: center;

  background: ${({ theme }) => theme.colors.primaryBomBom};
  color: ${({ theme }) => theme.colors.white};
  font: ${({ theme }) => theme.fonts.t6Regular};

  transition: all 0.2s ease;

  &:hover {
    filter: brightness(0.9);
  }
`;

const StyledArrowIcon = styled(ArrowIcon)`
  width: 18px;
  height: 18px;
`;

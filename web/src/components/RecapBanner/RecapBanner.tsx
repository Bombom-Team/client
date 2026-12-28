import { useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useTranslation } from 'react-i18next';
import ReadingInvitation from '@/components/ReadingInvitation/ReadingInvitation';
import RecapBannerLink from '@/components/RecapBannerLink/RecapBannerLink';
import { campaign } from '@/constants/recapCampaign';
import { useRecapVisibility } from '@/hooks/useRecapVisibility';
import { stamp } from '@/utils/recapStamp';
import type { MemberViewMonth } from '@/pages/my-page/types/viewMonth';
import type { Link } from '@tanstack/react-router';

interface RecapBannerProps {
  activityMonth?: MemberViewMonth;
}

const RecapBanner = ({ activityMonth }: RecapBannerProps) => {
  const { t } = useTranslation();
  const { visible } = useRecapVisibility();
  const device = useDevice();

  if (visible === false) return <ReadingInvitation />;
  if (visible !== true) return null;

  return (
    <Container
      to="/recap"
      state={(prev) => ({ ...prev, recapMonth: activityMonth })}
      search={{ ...campaign.period, step: 1 }}
    >
      <Content isMobile={device === 'mobile'}>
        <Stamp src={stamp(campaign.period.endDate)} alt="" />
        <span>
          {t('recap.banner', { year: campaign.period.endDate.slice(0, 4) })}
        </span>
        <Action aria-hidden="true">→</Action>
      </Content>
    </Container>
  );
};

export default RecapBanner;

const Container = styled(RecapBannerLink)`
  border-radius: 16px;
` as typeof Link;

const Content = styled.div<{ isMobile: boolean }>`
  width: 100%;
  min-height: ${({ isMobile }) => (isMobile ? '56px' : '64px')};
  padding: ${({ isMobile }) => (isMobile ? '10.5px 12px 5.5px' : '8.5px 22px 3.5px')};

  display: flex;
  gap: ${({ isMobile }) => (isMobile ? '8px' : '14px')};
  align-items: center;
  justify-content: center;

  font: ${({ theme, isMobile }) =>
    isMobile ? theme.fonts.t6Bold : theme.fonts.t7Bold};

  container-type: inline-size;
  word-break: keep-all;

  @container (width < 310px) {
    > span:first-of-type {
      font: ${({ theme }) => theme.fonts.t5Bold};
    }
  }
`;

const Stamp = styled.img`
  width: clamp(32px, 8cqw, 56px);
  height: auto;
`;

const Action = styled.span`
  color: #af420b;
  font: inherit;
`;

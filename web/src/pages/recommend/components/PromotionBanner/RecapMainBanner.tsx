import { useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useTranslation } from 'react-i18next';
import BookStack from '@/components/BookStack/BookStack';
import RecapBannerLink from '@/components/RecapBannerLink/RecapBannerLink';
import { campaign } from '@/constants/recapCampaign';
import { recapFontSize } from '@/utils/recapFontSize';
import { stamp } from '@/utils/recapStamp';
import type { Link } from '@tanstack/react-router';

interface RecapMainBannerProps {
  eligible: boolean;
}

const RecapMainBanner = ({ eligible }: RecapMainBannerProps) => {
  const { t } = useTranslation();
  const device = useDevice();
  const content = (
    <>
      <Content isMobile={device === 'mobile'}>
        <Label>
          {t('recap.annual', { year: campaign.period.endDate.slice(0, 4) })}
        </Label>
        <Title isMobile={device === 'mobile'}>
          {eligible ? t('recap.hero') : t('recap.invite')}
          <br />
          {eligible ? t('recap.heroEnd') : t('recap.inviteEnd')}
        </Title>
        <Action>{eligible ? t('recap.open') : t('recap.unread')} →</Action>
      </Content>
      <Illustration>
        {eligible ? (
          <Stamp src={stamp(campaign.period.endDate)} alt="" />
        ) : (
          <BookStack />
        )}
      </Illustration>
    </>
  );

  return eligible ? (
    <Container to="/recap" search={{ ...campaign.period, step: 1 }}>
      {content}
    </Container>
  ) : (
    <Container
      to="/storage"
      search={{
        unreadOnly: true,
        search: undefined,
        sort: undefined,
        newsletterId: undefined,
        page: undefined,
      }}
    >
      {content}
    </Container>
  );
};

export default RecapMainBanner;

const Container = styled(RecapBannerLink)`
  padding: 0 9%;
  border-radius: 24px;

  @container (width <= 560px) {
    padding: 0 6%;
    border-radius: 18px;
  }
` as typeof Link;

const Content = styled.div<{ isMobile: boolean }>`
  --label-limit: ${({ isMobile }) => (isMobile ? 'min(5cqw, 1.25rem)' : '2.6cqw')};
  --title-limit: ${({ isMobile }) => (isMobile ? 'min(8cqw, 36px)' : '5.5cqw')};

  max-width: 100%;

  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  align-items: flex-start;
`;

const Label = styled.span`
  color: #bb4200;
  font: ${({ theme }) => theme.fonts.t5Bold};

  /* 캐러셀 높이가 고정되어 큰 글자 배율과 배너 폭을 함께 고려한다. */
  font-size: min(var(--label-limit), ${recapFontSize(0.75, 0.5, '1cqw', 1.25)});
  line-height: 1.3;
  letter-spacing: 0.06em;
`;

const Title = styled.strong<{ isMobile: boolean }>`
  margin: ${({ isMobile }) =>
    isMobile ? '2.5cqw 0 4.5cqw' : '1.6cqw 0 2.5cqw'};

  font: ${({ theme }) => theme.fonts.t13Bold};
  font-size: min(var(--title-limit), ${({ isMobile }) =>
    isMobile
      ? recapFontSize(1, 0.875, '1.9cqw', 1.5)
      : recapFontSize(1, 0.875, '3.15cqw', 2.75)});
  line-height: 1.19;
  letter-spacing: -0.055em;

  word-break: keep-all;
`;

const Action = styled.span`
  padding: clamp(8px, 1.05cqw, 12px) clamp(12px, 2.1cqw, 20px);
  border-radius: 24px;

  background: ${({ theme }) => theme.colors.primaryBomBom};
  color: ${({ theme }) => theme.colors.white};
  font: ${({ theme }) => theme.fonts.t5Bold};
  font-size: min(var(--label-limit), ${recapFontSize(0.75, 0.5, '1cqw', 1)});
  line-height: 1.3;

  word-break: keep-all;
`;

const Illustration = styled.div`
  width: 35cqw;
  min-width: 0;

  flex-shrink: 1;

  @container (width <= 560px) {
    width: 41cqw;
    margin-right: -4cqw;
  }
`;

const Stamp = styled.img`
  width: 100%;
  display: block;
`;

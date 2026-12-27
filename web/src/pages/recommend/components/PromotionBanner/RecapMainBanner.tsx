import { useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import BookStack from '@/pages/recap/BookStack';
import { campaign } from '@/pages/recap/campaign';
import { stamp } from '@/pages/recap/postcard';
import RecapBannerLink from '@/pages/recap/RecapBannerLink';
import type { Link } from '@tanstack/react-router';

interface RecapMainBannerProps {
  eligible: boolean;
}

const RecapMainBanner = ({ eligible }: RecapMainBannerProps) => {
  const device = useDevice();
  const content = (
    <>
      <Content>
        <Label>{campaign.period.endDate.slice(0, 4)} 봄봄 리캡</Label>
        <Title isMobile={device === 'mobile'}>
          {eligible ? (
            <>
              올해의 읽기 기록이
              <br />
              도착했어요
            </>
          ) : (
            <>
              오늘 한 편,
              <br />
              같이 읽어 볼까요?
            </>
          )}
        </Title>
        <Action>
          {eligible ? '내 리캡 열어보기' : '안 읽은 뉴스레터 보기'} →
        </Action>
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

const Content = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
`;

const Label = styled.span`
  color: #bb4200;
  font: ${({ theme }) => theme.fonts.t5Bold};
  font-size: clamp(12px, 2cqw, 20px);
  letter-spacing: 0.06em;
`;

const Title = styled.strong<{ isMobile: boolean }>`
  margin: ${({ isMobile }) =>
    isMobile ? '2.5cqw 0 4.5cqw' : '1.6cqw 0 2.5cqw'};

  font: ${({ theme }) => theme.fonts.t13Bold};
  font-size: ${({ isMobile }) =>
    isMobile ? 'clamp(16px, 5.7cqw, 24px)' : 'clamp(16px, 4.65cqw, 44px)'};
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
  font-size: clamp(12px, 1.8cqw, 16px);

  word-break: keep-all;
`;

const Illustration = styled.div`
  width: 35cqw;
  flex-shrink: 0;

  @container (width <= 560px) {
    width: 41cqw;
    margin-right: -4cqw;
  }
`;

const Stamp = styled.img`
  width: 100%;
  display: block;
`;

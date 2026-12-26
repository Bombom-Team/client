import styled from '@emotion/styled';
import { useQuery } from '@tanstack/react-query';
import { Navigate } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import MaeilMailSubscriptionActions from './MaeilMailSubscriptionActions';
import SubscriptionActions from './SubscriptionActions';
import { queries } from '@/apis/queries';
import Badge from '@/components/Badge/Badge';
import ImageWithFallback from '@/components/ImageWithFallback/ImageWithFallback';
import { useNewsletterCategoryName } from '@/hooks/useNewsletterCategoryName';
import { useLocale } from '@/libs/i18n/useLocale';
import { trackPostHogEvent } from '@/libs/posthog/posthog';
import { openExternalLink } from '@/utils/externalLink';
import HomeIcon from '#/assets/svg/home.svg';

const IMAGE_SIZE = 72;
const POLLING_INTERVAL_MS = 5 * 1000;

interface SubscriptionDetailProps {
  newsletterId: number;
}

// 구독 뉴스레터 목록에서 들어오는 화면. 뉴스레터 상세의 정보와 소개를 보여 주고,
// 상세의 구독 방법·구독하기 자리에 구독 수정·취소를 둔다.
const SubscriptionDetail = ({ newsletterId }: SubscriptionDetailProps) => {
  const { t } = useTranslation();
  const language = useLocale();
  const getCategoryName = useNewsletterCategoryName();

  const { data: subscriptions, isSuccess: isSubscriptionsLoaded } = useQuery({
    ...queries.mySubscriptions.list({ language }),
    // 취소 요청 뒤 결과(완료·실패)가 나올 때까지만 다시 불러온다
    refetchInterval: ({ state }) =>
      state.data?.some(({ status }) => status === 'UNSUBSCRIBING')
        ? POLLING_INTERVAL_MS
        : false,
  });
  const { data: newsletter } = useQuery(
    queries.newsletterDetail({ id: newsletterId, language }),
  );

  const subscription = subscriptions?.find(
    (item) => item.newsletterId === newsletterId,
  );

  // 구독을 정리해 목록에서 빠졌거나 구독하지 않은 뉴스레터면 목록으로 돌려보낸다
  if (isSubscriptionsLoaded && !subscription) {
    return <Navigate to="/my/newsletters" replace />;
  }
  if (!subscription) return null;

  const openMainSite = () => {
    if (!newsletter) return;
    trackPostHogEvent('newsletter_website_clicked', {
      newsletter_id: newsletterId,
    });
    openExternalLink(newsletter.mainPageUrl);
  };

  return (
    <Container>
      <Hero>
        <NewsletterImage
          src={subscription.imageUrl ?? ''}
          alt=""
          width={IMAGE_SIZE}
          height={IMAGE_SIZE}
        />
        <InfoBox>
          <TitleRow>
            <Title>{subscription.name}</Title>
            {newsletter?.mainPageUrl && (
              <HomeButton
                type="button"
                onClick={openMainSite}
                aria-label={t('newsletterDetail.mainSiteDescription')}
              >
                <StyledHomeIcon aria-hidden="true" />
              </HomeButton>
            )}
          </TitleRow>
          {newsletter && (
            <MetaRow>
              <Badge text={getCategoryName(newsletter.category)} />
              <IssueCycle>
                {t('newsletterDetail.issueCycle', {
                  issueCycle: newsletter.issueCycle,
                })}
              </IssueCycle>
            </MetaRow>
          )}
        </InfoBox>
      </Hero>

      {subscription.newsletterSource === 'MAEIL_MAIL' ? (
        <MaeilMailSubscriptionActions />
      ) : (
        <SubscriptionActions subscription={subscription} />
      )}

      <Description>
        {newsletter?.description ?? subscription.description}
      </Description>
    </Container>
  );
};

export default SubscriptionDetail;

// 목록 화면과 같은 폭으로 맞춘다
const Container = styled.div`
  max-width: 720px;

  display: flex;
  gap: 20px;
  flex-direction: column;

  word-break: keep-all;
`;

const Hero = styled.div`
  display: flex;
  gap: 16px;
  align-items: center;
`;

const NewsletterImage = styled(ImageWithFallback)`
  width: ${IMAGE_SIZE}px;
  height: ${IMAGE_SIZE}px;
  border: 1px solid ${({ theme }) => theme.colors.dividers};
  border-radius: 12px;

  flex-shrink: 0;

  object-fit: cover;
`;

const InfoBox = styled.div`
  min-width: 0;

  display: flex;
  gap: 8px;
  flex-direction: column;
`;

const TitleRow = styled.div`
  display: flex;
  gap: 4px;
  align-items: center;
`;

const Title = styled.h2`
  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t9Bold};
`;

const HomeButton = styled.button`
  padding: 4px;

  display: flex;
  flex-shrink: 0;
`;

const StyledHomeIcon = styled(HomeIcon)`
  width: 20px;
  height: 20px;

  fill: ${({ theme }) => theme.colors.primaryBomBom};
`;

const MetaRow = styled.div`
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  align-items: center;

  font: ${({ theme }) => theme.fonts.t5Regular};
`;

const IssueCycle = styled.p`
  color: ${({ theme }) => theme.colors.textSecondary};
`;

const Description = styled.p`
  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t6Regular};
`;

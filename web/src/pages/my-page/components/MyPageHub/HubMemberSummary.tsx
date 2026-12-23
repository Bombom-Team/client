import styled from '@emotion/styled';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import HubMenuItem from './HubMenuItem';
import HubMenuSection from './HubMenuSection';
import HubProfile from './HubProfile';
import ReadingStatsCard from './ReadingStatsCard';
import SubscriptionEmailCard from './SubscriptionEmailCard';
import { queries } from '@/apis/queries';
import { MAX_STORAGE_ARTICLE_COUNT } from '@/constants/storage';
import { useIsChallengeAvailable } from '@/hooks/useIsChallengeAvailable';
import { useLocale } from '@/libs/i18n/useLocale';
import type { UserProfile } from '@/types/me';
import MailIcon from '#/assets/svg/mail-line.svg';
import MemoIcon from '#/assets/svg/memo-line.svg';
import NewsletterIcon from '#/assets/svg/newsletter-line.svg';
import StarIcon from '#/assets/svg/star-line.svg';
import StorageIcon from '#/assets/svg/storage-line.svg';
import TrophyIcon from '#/assets/svg/trophy-line.svg';

const ICON_SIZE = 24;

interface HubMemberSummaryProps {
  userProfile: UserProfile;
}

// 로그인한 회원에게만 보이는 영역. 회원 API를 부르는 조회를 이 안에 모아 비로그인에서는 요청하지 않는다.
const HubMemberSummary = ({ userProfile }: HubMemberSummaryProps) => {
  const { t } = useTranslation();
  const language = useLocale();
  const isChallengeAvailable = useIsChallengeAvailable();
  const { data: highlightStatistics } = useQuery(
    queries.highlightStatisticsNewsletter(),
  );
  const { data: subscriptions } = useQuery(
    queries.mySubscriptions.list({ language }),
  );
  const { data: storageStatistics } = useQuery(
    queries.articlesStatisticsNewsletters({}),
  );

  return (
    <>
      <SummaryWrapper>
        <HubProfile userProfile={userProfile} />
        <SubscriptionEmailCard email={userProfile.email} />
        <ReadingStatsCard />
      </SummaryWrapper>

      <HubMenuSection title={t('my.hub.sections.reading')}>
        <HubMenuItem
          to="/memo"
          icon={<MemoIcon width={ICON_SIZE} height={ICON_SIZE} />}
          label={t('my.hub.menu.memo')}
          value={highlightStatistics?.totalCount.toLocaleString(language)}
        />
        <HubMenuItem
          to="/my/newsletters"
          icon={<NewsletterIcon width={ICON_SIZE} height={ICON_SIZE} />}
          label={t('my.tabs.newsletters')}
          value={subscriptions?.length.toLocaleString(language)}
        />
        <HubMenuItem
          to="/storage"
          icon={<StorageIcon width={ICON_SIZE} height={ICON_SIZE} />}
          label={t('my.hub.menu.storageUsage')}
          value={
            storageStatistics &&
            `${storageStatistics.totalCount.toLocaleString(language)}/${MAX_STORAGE_ARTICLE_COUNT.toLocaleString(language)}`
          }
        />
        <HubMenuItem
          to="/guide"
          icon={<MailIcon width={ICON_SIZE} height={ICON_SIZE} />}
          label={t('my.hub.menu.guide')}
        />
      </HubMenuSection>

      <HubMenuSection title={t('my.hub.sections.activity')}>
        {isChallengeAvailable && (
          <HubMenuItem
            to="/my/challenges"
            icon={<TrophyIcon width={ICON_SIZE} height={ICON_SIZE} />}
            label={t('my.tabs.challenges')}
          />
        )}
        <HubMenuItem
          to="/my/rewards"
          icon={<StarIcon width={ICON_SIZE} height={ICON_SIZE} />}
          label={t('my.tabs.rewards')}
        />
      </HubMenuSection>
    </>
  );
};

export default HubMemberSummary;

const SummaryWrapper = styled.div`
  padding-bottom: 24px;

  display: flex;
  gap: 16px;
  flex-direction: column;
`;

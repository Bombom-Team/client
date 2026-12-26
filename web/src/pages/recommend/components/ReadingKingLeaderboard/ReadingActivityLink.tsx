import { ChevronIcon } from '@bombom/shared/ui-web';
import { useTranslation } from 'react-i18next';
import { MoreLink } from './ReadingKingLeaderboard.styles';
import { trackEvent } from '@/libs/googleAnalytics/gaEvents';
import { trackPostHogEvent } from '@/libs/posthog/posthog';

const ReadingActivityLink = () => {
  const { t } = useTranslation();
  return (
    <MoreLink
      to="/my/reading-activity"
      onClick={() => {
        trackPostHogEvent('ranking_reading_activity_clicked', {});
        trackEvent({
          category: 'ReadingActivity',
          action: '읽기 활동 진입',
          label: '둘러보기 랭킹',
        });
      }}
    >
      {t('recommend.leaderboard.activityLink')}
      <ChevronIcon direction="right" width={16} height={16} />
    </MoreLink>
  );
};

export default ReadingActivityLink;

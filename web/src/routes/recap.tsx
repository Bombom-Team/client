import { ApiError } from '@bombom/shared/apis';
import styled from '@emotion/styled';
import { useQuery } from '@tanstack/react-query';
import { createFileRoute } from '@tanstack/react-router';
import { t } from 'i18next';
import { useTranslation } from 'react-i18next';
import { queries } from '@/apis/queries';
import { RecapRefreshError } from '@/apis/recap/recap.query';
import ReadingInvitation from '@/components/ReadingInvitation/ReadingInvitation';
import RecapReturnLink from '@/components/RecapReturnLink/RecapReturnLink';
import { campaign, LAST_STEP } from '@/constants/recapCampaign';
import { useAuth } from '@/contexts/AuthContext';
import RequireLogin from '@/hocs/RequireLogin';
import { useRecapWindowFocus } from '@/hooks/useRecapWindowFocus';
import { useIsAccountLocaleApplied } from '@/libs/i18n/useIsAccountLocaleApplied';
import { useLocale } from '@/libs/i18n/useLocale';
import RecapBook, { Notice } from '@/pages/recap/components/RecapBook';
import RecapLoading from '@/pages/recap/components/RecapLoading';

export const Route = createFileRoute('/recap')({
  head: () => ({
    meta: [
      { title: t('meta.title.recap') },
      { name: 'robots', content: 'noindex, nofollow' },
    ],
  }),
  validateSearch: (search) => {
    const defaults =
      search.startDate === undefined && search.endDate === undefined;
    const step = Number(search.step);
    return {
      ...(defaults
        ? campaign.period
        : {
            startDate: String(search.startDate ?? ''),
            endDate: String(search.endDate ?? ''),
          }),
      step: Number.isInteger(step) && step >= 1 && step <= LAST_STEP ? step : 1,
    };
  },
  component: RecapPage,
});

function RecapPage() {
  const { t } = useTranslation();
  const { userProfile, isLoading } = useAuth();
  const language = useLocale();
  const isLocaleApplied = useIsAccountLocaleApplied();
  const { startDate, endDate, step } = Route.useSearch();
  const navigate = Route.useNavigate();
  const period = { startDate, endDate };
  const { data, error, refetch, fetchStatus } = useQuery({
    ...queries.recap(userProfile?.id ?? 0, { ...period, language }),
    enabled: !!userProfile && isLocaleApplied,
  });
  useRecapWindowFocus(userProfile && isLocaleApplied ? refetch : undefined);

  if (isLoading || !isLocaleApplied) return <RecapLoading />;
  if (!userProfile) return <RequireLogin />;
  if (error && !(data && error instanceof RecapRefreshError)) {
    const status = error instanceof ApiError ? error.status : 0;
    return (
      <Notice>
        {status === 400 ? t('recap.invalid') : t('recap.error')}
        {status !== 400 && (
          <button onClick={() => void refetch()}>{t('recap.retry')}</button>
        )}
        <RecapReturnLink label="back" />
      </Notice>
    );
  }
  if (data === undefined) return <RecapLoading />;
  if (data === null) return <ReadingInvitation standalone />;
  return (
    <>
      <RecapBook
        isChecking={fetchStatus !== 'idle'}
        memberId={userProfile.id}
        data={data}
        period={period}
        nickname={userProfile.nickname ?? ''}
        step={step}
        go={(next) =>
          void navigate({
            search: { ...period, step: next },
            state: true,
            replace: true,
            resetScroll: true,
          })
        }
      />
      {fetchStatus !== 'idle' && (
        <CheckNotice>
          <span role="status">
            {fetchStatus === 'paused'
              ? t('recap.offline')
              : t('recap.checking')}
          </span>
          {fetchStatus === 'paused' && <RecapReturnLink />}
        </CheckNotice>
      )}
    </>
  );
}

const CheckNotice = styled.div`
  position: fixed;

  display: grid;
  gap: 12px;
  align-content: center;

  color: #1d282a;

  inset: 0;
  place-items: center;

  a {
    padding: 12px 16px;
    text-decoration: underline;
  }
`;

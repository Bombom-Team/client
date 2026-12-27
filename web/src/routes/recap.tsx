import { ApiError } from '@bombom/shared/apis';
import styled from '@emotion/styled';
import { useQuery } from '@tanstack/react-query';
import { createFileRoute, Link } from '@tanstack/react-router';
import { queries } from '@/apis/queries';
import { RecapRefreshError } from '@/apis/recap/recap.query';
import ReadingInvitation from '@/components/ReadingInvitation/ReadingInvitation';
import { campaign, LAST_STEP } from '@/constants/recapCampaign';
import { useAuth } from '@/contexts/AuthContext';
import RequireLogin from '@/hocs/RequireLogin';
import { useRecapWindowFocus } from '@/hooks/useRecapWindowFocus';
import RecapBook, { Notice } from '@/pages/recap/components/RecapBook';
import RecapLoading from '@/pages/recap/components/RecapLoading';

export const Route = createFileRoute('/recap')({
  head: () => ({
    meta: [
      { title: '봄봄 | 리캡' },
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
  const { userProfile, isLoading } = useAuth();
  const { startDate, endDate, step } = Route.useSearch();
  const navigate = Route.useNavigate();
  const period = { startDate, endDate };
  const { data, error, refetch, fetchStatus } = useQuery({
    ...queries.recap(userProfile?.id ?? 0, period),
    enabled: !!userProfile,
  });
  useRecapWindowFocus(userProfile ? refetch : undefined);

  if (isLoading) return <RecapLoading />;
  if (!userProfile) return <RequireLogin />;
  if (error && !(data && error instanceof RecapRefreshError)) {
    const status = error instanceof ApiError ? error.status : 0;
    return (
      <Notice>
        {status === 400
          ? '조회 기간을 확인해 주세요.'
          : '리캡을 불러오지 못했어요.'}
        {status !== 400 && (
          <button onClick={() => void refetch()}>다시 시도</button>
        )}
        <Link to="/today">홈으로 돌아가기</Link>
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
            replace: true,
            resetScroll: true,
          })
        }
      />
      {fetchStatus !== 'idle' && (
        <CheckNotice>
          <span role="status">
            {fetchStatus === 'paused'
              ? '인터넷에 연결되면 리캡을 다시 불러올게요.'
              : '로그인 계정을 확인하고 있어요.'}
          </span>
          {fetchStatus === 'paused' && <Link to="/today">닫기 ×</Link>}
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

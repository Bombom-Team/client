import { Button, useModal, useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useQuery } from '@tanstack/react-query';
import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { t } from 'i18next';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { queries } from '@/apis/queries';
import { useAuth } from '@/contexts/AuthContext';
import { trackEvent } from '@/libs/googleAnalytics/gaEvents';
import { trackPostHogEvent } from '@/libs/posthog/posthog';
import { useTrackedView } from '@/libs/posthog/useTrackedView';
import LoginSheet from '@/pages/newsletter-request/components/LoginSheet';
import NewsletterRequestItem from '@/pages/newsletter-request/components/NewsletterRequestItem';
import useToggleNewsletterRequestLikeMutation from '@/pages/newsletter-request/hooks/useToggleNewsletterRequestLikeMutation';
import type { NewsletterRequest } from '@/apis/newsletterRequests/newsletterRequests.api';
import ClockIcon from '#/assets/svg/clock.svg';

type BoardTab = 'all' | 'mine';

const BOARD_PATH = '/newsletter-requests';
const FUNNEL_PATH = '/newsletter-requests/new';

export const Route = createFileRoute('/_bombom/_main/newsletter-requests')({
  validateSearch: (search: Record<string, unknown>): { tab?: BoardTab } => ({
    tab: search.tab === 'mine' ? 'mine' : undefined,
  }),
  head: () => ({
    meta: [{ title: t('meta.title.newsletterRequests') }],
  }),
  component: NewsletterRequestBoardPage,
});

function NewsletterRequestBoardPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { tab = 'all' } = Route.useSearch();
  const { isLoggedIn } = useAuth();
  const device = useDevice();
  const isPC = device === 'pc';
  const [loginRedirectPath, setLoginRedirectPath] = useState(FUNNEL_PATH);
  const { modalRef, isOpen, openModal, closeModal } = useModal();

  const {
    data: requests = [],
    isLoading: isRequestsLoading,
    isError: isRequestsError,
    refetch: refetchRequests,
  } = useQuery(queries.newsletterRequests());
  const {
    data: myRequests = [],
    isLoading: isMyRequestsLoading,
    isError: isMyRequestsError,
    refetch: refetchMyRequests,
  } = useQuery({
    ...queries.myNewsletterRequests(),
    enabled: isLoggedIn && tab === 'mine',
  });
  const { mutate: toggleLike, isPending: isLikePending } =
    useToggleNewsletterRequestLikeMutation();

  const isMineTab = tab === 'mine';
  const visibleRequests = isMineTab ? myRequests : requests;
  const isVisibleLoading = isMineTab ? isMyRequestsLoading : isRequestsLoading;
  const needsLoginForMine = isMineTab && !isLoggedIn;
  // 조회에 실패하면 목록이 비어 보인다. 빈 목록 문구와 구분해 다시 시도하게 한다.
  const isVisibleError =
    !needsLoginForMine &&
    (isMineTab ? isMyRequestsError : isRequestsError) &&
    visibleRequests.length === 0;
  const isEmpty =
    !needsLoginForMine &&
    !isVisibleLoading &&
    !isVisibleError &&
    visibleRequests.length === 0;

  useTrackedView(
    'newsletter_requests_viewed',
    { step: tab, count: visibleRequests.length },
    !needsLoginForMine && !isVisibleLoading && !isVisibleError,
  );
  const handleRetry = () => {
    if (isMineTab) void refetchMyRequests();
    else void refetchRequests();
  };

  const handleTabChange = (nextTab: BoardTab) => {
    if (nextTab !== tab)
      trackPostHogEvent('request_tab_changed', { step: nextTab });
    navigate({
      to: BOARD_PATH,
      search: nextTab === 'mine' ? { tab: 'mine' } : {},
      replace: true,
    });
  };

  const handleStartClick = () => {
    trackEvent({
      category: 'Newsletter',
      action: '새 뉴스레터 신청하기 버튼 클릭',
    });
    if (!isLoggedIn) {
      setLoginRedirectPath(FUNNEL_PATH);
      openModal();
      return;
    }
    navigate({ to: FUNNEL_PATH });
  };

  const handleLikeToggle = (request: NewsletterRequest) => {
    if (!isLoggedIn) {
      setLoginRedirectPath(BOARD_PATH);
      openModal();
      return;
    }
    toggleLike({
      newsletterRequestId: request.id,
      liked: request.liked,
    });
  };

  return (
    <Container>
      <HeadWrapper>
        <Eyebrow>{t('newsletterRequest.board.eyebrow')}</Eyebrow>
        <Title>{t('newsletterRequest.board.title')}</Title>
      </HeadWrapper>

      <TabWrapper
        role="tablist"
        aria-label={t('newsletterRequest.board.tabsLabel')}
      >
        <TabButton
          role="tab"
          type="button"
          aria-selected={tab === 'all'}
          isSelected={tab === 'all'}
          onClick={() => handleTabChange('all')}
        >
          {t('newsletterRequest.board.allTab')}
        </TabButton>
        <TabButton
          role="tab"
          type="button"
          aria-selected={tab === 'mine'}
          isSelected={tab === 'mine'}
          onClick={() => handleTabChange('mine')}
        >
          {t('newsletterRequest.board.mineTab')}
        </TabButton>
      </TabWrapper>

      {needsLoginForMine ? (
        <EmptyBox>{t('newsletterRequest.board.loginToSeeMine')}</EmptyBox>
      ) : (
        <RequestList>
          {visibleRequests.map((request) => (
            <NewsletterRequestItem
              key={request.id}
              request={request}
              onLikeToggle={handleLikeToggle}
              isLikePending={isLikePending}
            />
          ))}
        </RequestList>
      )}
      {isVisibleError && (
        <ErrorBox>
          <ErrorText>{t('newsletterRequest.board.loadFailed')}</ErrorText>
          <Button variant="outlined" onClick={handleRetry}>
            {t('newsletterRequest.board.retry')}
          </Button>
        </ErrorBox>
      )}
      {isEmpty && (
        <EmptyBox>
          {isMineTab
            ? t('newsletterRequest.board.emptyMine')
            : t('newsletterRequest.board.empty')}
        </EmptyBox>
      )}

      <CtaWrapper isPC={isPC}>
        <TimePromise>
          <ClockIcon width={14} height={14} />
          <span>
            <TimeHighlight>
              {t('newsletterRequest.board.timeHighlight')}
            </TimeHighlight>
            {t('newsletterRequest.board.timeSuffix')}
          </span>
        </TimePromise>
        <StartButton onClick={handleStartClick}>
          {t('newsletterRequest.board.start')}
        </StartButton>
      </CtaWrapper>

      <LoginSheet
        modalRef={modalRef}
        isOpen={isOpen}
        closeModal={closeModal}
        title={
          loginRedirectPath === FUNNEL_PATH
            ? t('newsletterRequest.board.loginToRequest')
            : t('newsletterRequest.board.loginToLike')
        }
        redirectPath={loginRedirectPath}
      />
    </Container>
  );
}

const Container = styled.div`
  width: 100%;
  max-width: 560px;
  margin: 0 auto;

  display: flex;
  gap: 20px;
  flex-direction: column;
`;

const HeadWrapper = styled.div`
  display: flex;
  gap: 8px;
  flex-direction: column;
`;

const Eyebrow = styled.span`
  color: ${({ theme }) => theme.colors.primaryBomBom};
  font: ${({ theme }) => theme.fonts.t4Bold};
`;

const Title = styled.h1`
  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t10Bold};
`;

const TabWrapper = styled.div`
  padding: 4px;
  border-radius: 14px;

  display: grid;
  gap: 4px;

  background-color: ${({ theme }) => theme.colors.disabledBackground};

  grid-template-columns: 1fr 1fr;
`;

const TabButton = styled.button<{ isSelected: boolean }>`
  padding: 12px;
  border-radius: 12px;
  box-shadow: ${({ isSelected }) =>
    isSelected ? '0 1px 3px rgb(0 0 0 / 8%)' : 'none'};

  background-color: ${({ theme, isSelected }) =>
    isSelected ? theme.colors.white : 'transparent'};
  color: ${({ theme, isSelected }) =>
    isSelected ? theme.colors.textPrimary : theme.colors.textTertiary};
  font: ${({ theme }) => theme.fonts.t5Bold};
`;

const RequestList = styled.ul`
  display: flex;
  flex-direction: column;
`;

const EmptyBox = styled.p`
  padding: 40px 0;

  color: ${({ theme }) => theme.colors.textTertiary};
  font: ${({ theme }) => theme.fonts.t5Regular};
  text-align: center;
`;

const ErrorBox = styled.div`
  padding: 40px 0;

  display: flex;
  gap: 12px;
  flex-direction: column;
  align-items: center;

  color: ${({ theme }) => theme.colors.textTertiary};
  font: ${({ theme }) => theme.fonts.t5Regular};
`;

const ErrorText = styled.span``;

const CtaWrapper = styled.div<{ isPC: boolean }>`
  position: sticky;
  bottom: ${({ theme, isPC }) =>
    isPC ? '0' : `calc(${theme.heights.bottomNav} + ${theme.safeArea.bottom})`};
  padding: 12px 0 16px;

  display: flex;
  gap: 8px;
  flex-direction: column;

  background: linear-gradient(
    to bottom,
    rgb(255 255 255 / 0%),
    ${({ theme }) => theme.colors.white} 24%
  );
`;

const TimePromise = styled.p`
  display: flex;
  gap: 4px;
  align-items: center;
  justify-content: center;

  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t4Regular};
`;

const TimeHighlight = styled.b`
  color: ${({ theme }) => theme.colors.primaryBomBom};
`;

const StartButton = styled(Button)`
  width: 100%;
  height: 52px;

  font: ${({ theme }) => theme.fonts.t6Bold};
`;

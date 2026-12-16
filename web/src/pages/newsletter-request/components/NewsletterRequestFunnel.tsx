import { ApiError } from '@bombom/shared/apis';
import { Button, useModal, toast, useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useQueryClient } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { t } from 'i18next';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import DoneTimeline from './DoneTimeline';
import DuplicateRequestSheet, {
  type DuplicateRelation,
} from './DuplicateRequestSheet';
import FunnelLayout from './FunnelLayout';
import FunnelTitle from './FunnelTitle';
import NameSuggestionList from './NameSuggestionList';
import RegisteredNewsletterCard from './RegisteredNewsletterCard';
import useCreateNewsletterRequestMutation from '../hooks/useCreateNewsletterRequestMutation';
import useNameSuggestions from '../hooks/useNameSuggestions';
import useToggleNewsletterRequestLikeMutation from '../hooks/useToggleNewsletterRequestLikeMutation';
import { getRequestCount } from '../utils/newsletterRequestDisplay';
import {
  isValidNewsletterUrl,
  toAbsoluteUrl,
  toHostLabel,
} from '../utils/newsletterRequestUrl';
import { queries } from '@/apis/queries';
import InputField from '@/components/InputField/InputField';
import RequireLoginCard from '@/components/RequireLoginCard/RequireLoginCard';
import { useAuth } from '@/contexts/AuthContext';
import { trackEvent } from '@/libs/googleAnalytics/gaEvents';
import { flowStep } from '@/libs/posthog/flow';
import { trackPostHogEvent } from '@/libs/posthog/posthog';
import { useTrackedView } from '@/libs/posthog/useTrackedView';
import type { NewsletterRequest } from '@/apis/newsletterRequests/newsletterRequests.api';
import type { ChangeEvent } from 'react';
import CheckIcon from '#/assets/svg/check.svg';
import ClockIcon from '#/assets/svg/clock.svg';

type FunnelStep = 'name' | 'link' | 'reason' | 'confirm' | 'done';

const QUESTION_STEPS: FunnelStep[] = ['name', 'link', 'reason', 'confirm'];
const NAME_MAX_LENGTH = 50;
const REASON_MAX_LENGTH = 200;
const BOARD_PATH = '/newsletter-requests';
const DUPLICATED_DATA_ERROR_CODE = 'M009';

type DuplicateTarget = {
  id: number;
  name: string;
  // 신청 현황 목록과 내 신청 어디에서도 찾지 못하면 인원을 알 수 없다.
  requestCount: number | null;
  relation: DuplicateRelation;
};

const toRelation = (
  request: Pick<NewsletterRequest, 'liked' | 'mine'> | undefined,
): DuplicateRelation => {
  if (request?.mine) return 'mine';
  if (request?.liked) return 'liked';
  return 'none';
};

interface HandleLinkNextParams {
  isFromSubmit?: boolean;
}

const formatElapsed = (milliseconds: number) => {
  const seconds = Math.max(1, Math.round(milliseconds / 1000));
  if (seconds < 60) return t('newsletterRequest.funnel.seconds', { seconds });
  return t('newsletterRequest.funnel.minutesSeconds', {
    minutes: Math.floor(seconds / 60),
    seconds: seconds % 60,
  });
};

const NewsletterRequestFunnel = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { isLoggedIn } = useAuth();
  const startedAtRef = useRef(Date.now());
  const [step, setStep] = useState<FunnelStep>('name');
  const [name, setName] = useState('');
  const [url, setUrl] = useState('');
  const [reason, setReason] = useState('');
  const [isNotificationEnabled, setIsNotificationEnabled] = useState(true);
  const [urlError, setUrlError] = useState<string | null>(null);
  const [isChecking, setIsChecking] = useState(false);
  const [elapsed, setElapsed] = useState<string | null>(null);
  const [duplicateTarget, setDuplicateTarget] =
    useState<DuplicateTarget | null>(null);
  // 링크 확인 결과 이미 봄봄에 있는 뉴스레터. 이동하지 않고 입력창 아래에 보여준다.
  const [registeredNewsletterId, setRegisteredNewsletterId] = useState<
    number | null
  >(null);
  const urlInputRef = useRef<HTMLInputElement>(null);
  const nameFieldRef = useRef<HTMLDivElement>(null);
  const registeredNoticeRef = useRef<HTMLParagraphElement>(null);
  // 링크 확인 응답이 늦게 와도 지금 화면과 맞을 때만 반영하려고 최신 값을 따로 둔다.
  const latestUrlRef = useRef(url);
  const latestStepRef = useRef(step);
  useLayoutEffect(() => {
    latestUrlRef.current = url;
    latestStepRef.current = step;
  }, [url, step]);
  const duplicateModal = useModal({
    onClose: () => setDuplicateTarget(null),
  });
  const suggestions = useNameSuggestions(name);
  // 스크린리더에는 목록 전체 대신 결과 개수만 알린다.
  const suggestionSummary = suggestions.hasResults
    ? t('newsletterRequest.suggestions.summary', {
        newsletters: suggestions.newsletters.length,
        requests: suggestions.requests.length,
      })
    : '';
  const device = useDevice();
  const isMobile = device === 'mobile';

  // 모바일은 키보드가 결과를 가리기 쉬워서, 결과가 처음 뜰 때 이름 입력칸을 화면 위쪽으로 올린다.
  // 단계 이동으로는 다시 올리지 않도록 결과가 생길 때만 반응한다.
  useEffect(() => {
    if (
      isMobile &&
      suggestions.hasResults &&
      latestStepRef.current === 'name'
    ) {
      nameFieldRef.current?.scrollIntoView({
        block: 'start',
        behavior: 'smooth',
      });
    }
  }, [isMobile, suggestions.hasResults]);

  // 링크 확인 결과로 '다음' 버튼이 사라지므로, 포커스를 안내 문구로 옮겨 스크린리더가 읽게 한다.
  useEffect(() => {
    if (registeredNewsletterId) registeredNoticeRef.current?.focus();
  }, [registeredNewsletterId]);

  const { mutate: createRequest, isPending: isCreating } =
    useCreateNewsletterRequestMutation({
      onSuccess: () => {
        trackEvent({ category: 'Newsletter', action: '뉴스레터 신청 완료' });
        setElapsed(formatElapsed(Date.now() - startedAtRef.current));
        setStep('done');
      },
      onError: (error) => {
        if (
          error instanceof ApiError &&
          error.rawBody?.code === DUPLICATED_DATA_ERROR_CODE
        ) {
          handleLinkNext({ isFromSubmit: true });
          return;
        }
        toast.error(t('newsletterRequest.funnel.submitFailed'));
      },
    });
  const { mutate: toggleLike, isPending: isLiking } =
    useToggleNewsletterRequestLikeMutation();

  const stepNumber = QUESTION_STEPS.indexOf(step) + 1;
  // 신청을 보내거나 중복 링크를 다시 확인하는 동안에는 보낸 값과 화면이 어긋나지 않게 입력을 잠근다.
  const isSubmitLocked = step === 'confirm' && (isCreating || isChecking);

  useEffect(() => flowStep(step), [step]);
  useTrackedView('request_step_viewed', { step }, isLoggedIn);
  const goBack = () => {
    if (isSubmitLocked) return;
    const previousStep = QUESTION_STEPS[stepNumber - 2];
    if (!previousStep) {
      navigate({ to: BOARD_PATH });
      return;
    }
    setStep(previousStep);
  };

  const openDuplicateSheet = (target: DuplicateTarget) => {
    trackPostHogEvent('request_duplicate_viewed', { state: 'duplicate' });
    setDuplicateTarget(target);
    duplicateModal.openModal();
  };

  // 이름 단계 검색 결과에서 바로 공감한다. 결과 목록이 새로고침되며 '공감함'으로 바뀐다.
  const handleSuggestionLike = (request: NewsletterRequest) => {
    toggleLike({ newsletterRequestId: request.id, liked: false });
  };

  const handleUrlChange = (event: ChangeEvent<HTMLInputElement>) => {
    setUrl(event.target.value);
    setUrlError(null);
    setRegisteredNewsletterId(null);
  };

  const resetLink = () => {
    setUrl('');
    setRegisteredNewsletterId(null);
    urlInputRef.current?.focus();
  };

  const handleLinkNext = async ({
    isFromSubmit = false,
  }: HandleLinkNextParams = {}) => {
    if (!isValidNewsletterUrl(url)) {
      setUrlError(t('newsletterRequest.funnel.invalidUrl'));
      return;
    }
    const requestedUrl = url;
    const requestedStep = step;
    // 확인하는 사이 링크를 고쳤거나 다른 단계로 갔다면 지난 결과는 버린다.
    const isStale = () =>
      latestUrlRef.current !== requestedUrl ||
      latestStepRef.current !== requestedStep;
    setIsChecking(true);
    try {
      const check = await queryClient.fetchQuery(
        queries.newsletterRequestCheck({ url: toAbsoluteUrl(requestedUrl) }),
      );
      if (isStale()) return;
      trackPostHogEvent('request_link_checked', {
        state:
          check.result === 'REGISTERED'
            ? 'registered'
            : check.result === 'REQUESTED'
              ? 'duplicate'
              : 'available',
      });
      if (check.result === 'REGISTERED' && check.newsletterId) {
        // 신청 직전 중복으로 돌아온 경우에만 링크 단계로 되돌려 결과를 보여준다.
        if (isFromSubmit) setStep('link');
        setRegisteredNewsletterId(check.newsletterId);
        trackPostHogEvent('request_duplicate_viewed', {
          state: 'registered',
          newsletter_id: check.newsletterId,
        });
        return;
      }
      if (check.result === 'REQUESTED' && check.newsletterRequestId) {
        const requests = await queryClient.fetchQuery(
          queries.newsletterRequests(),
        );
        if (isStale()) return;
        const isCheckedRequest = (request: NewsletterRequest) =>
          request.id === check.newsletterRequestId;
        let found = requests.find(isCheckedRequest);
        if (!found) {
          // 신청 현황은 공감 순 상위 일부만 내려온다. 거기 없으면 내가 신청했거나 공감한 목록에서 한 번 더 찾는다.
          const myRequests = await queryClient.fetchQuery(
            queries.myNewsletterRequests(),
          );
          if (isStale()) return;
          found = myRequests.find(isCheckedRequest);
        }
        openDuplicateSheet({
          id: check.newsletterRequestId,
          name: found?.name ?? name,
          requestCount: found ? getRequestCount(found) : null,
          relation: toRelation(found),
        });
        return;
      }
      setStep('reason');
    } catch {
      // 확인하는 사이 고친 링크의 실패는 알리지 않는다.
      if (isStale()) return;
      toast.error(t('newsletterRequest.funnel.linkCheckFailed'));
    } finally {
      setIsChecking(false);
    }
  };

  const handleSubmit = () => {
    createRequest({
      name: name.trim(),
      url: toAbsoluteUrl(url),
      reason: reason.trim() || undefined,
      isNotificationEnabled,
    });
  };

  const handleLike = () => {
    if (!duplicateTarget || duplicateTarget.relation !== 'none') return;
    toggleLike(
      { newsletterRequestId: duplicateTarget.id, liked: false },
      { onSuccess: () => navigate({ to: BOARD_PATH }) },
    );
  };

  const goToMyRequests = () => {
    navigate({ to: BOARD_PATH, search: { tab: 'mine' } });
  };

  if (!isLoggedIn) {
    return <RequireLoginCard />;
  }

  if (step === 'done') {
    return (
      <DoneContainer>
        <DoneHeroWrapper>
          <CheckCircle>
            <CheckIcon width={32} height={32} />
          </CheckCircle>
          {elapsed && (
            <ElapsedBox>
              <ClockIcon width={14} height={14} />
              {t('newsletterRequest.funnel.elapsed', { time: elapsed })}
            </ElapsedBox>
          )}
          <FunnelTitle
            title={t('newsletterRequest.funnel.doneTitle')}
            description={
              isNotificationEnabled
                ? t('newsletterRequest.funnel.doneNotify', {
                    name: name.trim(),
                  })
                : t('newsletterRequest.funnel.doneDescription')
            }
          />
        </DoneHeroWrapper>
        <DoneTimeline />
        <PrimaryButton onClick={goToMyRequests}>
          {t('newsletterRequest.funnel.viewMine')}
        </PrimaryButton>
      </DoneContainer>
    );
  }

  return (
    <>
      <FunnelLayout
        step={stepNumber}
        totalStep={QUESTION_STEPS.length}
        onBack={goBack}
        footer={
          <>
            {step === 'name' && (
              <PrimaryButton
                disabled={!name.trim()}
                onClick={() => setStep('link')}
              >
                {suggestions.hasResults
                  ? t('newsletterRequest.funnel.noMatch')
                  : t('newsletterRequest.funnel.next')}
              </PrimaryButton>
            )}
            {step === 'link' &&
              (registeredNewsletterId ? (
                <TextButton variant="transparent" onClick={resetLink}>
                  {t('newsletterRequest.funnel.retryLink')}
                </TextButton>
              ) : (
                <PrimaryButton
                  disabled={!url.trim() || isChecking}
                  onClick={() => handleLinkNext()}
                >
                  {t('newsletterRequest.funnel.next')}
                </PrimaryButton>
              ))}
            {step === 'reason' && (
              <ButtonRow>
                <SecondaryButton
                  variant="outlined"
                  onClick={() => {
                    setReason('');
                    setStep('confirm');
                  }}
                >
                  {t('newsletterRequest.funnel.skip')}
                </SecondaryButton>
                <PrimaryButton
                  disabled={!reason.trim()}
                  onClick={() => setStep('confirm')}
                >
                  {t('newsletterRequest.funnel.next')}
                </PrimaryButton>
              </ButtonRow>
            )}
            {step === 'confirm' && (
              <PrimaryButton disabled={isSubmitLocked} onClick={handleSubmit}>
                {t('newsletterRequest.funnel.submit')}
              </PrimaryButton>
            )}
          </>
        }
      >
        {step === 'name' && (
          <>
            <FunnelTitle
              showTimePromise
              title={
                <>
                  {t('newsletterRequest.funnel.nameTitleLine1')}
                  <br />
                  {t('newsletterRequest.funnel.nameTitleLine2')}
                </>
              }
              description={t('newsletterRequest.funnel.nameDescription')}
            />
            <NameFieldWrapper ref={nameFieldRef}>
              <InputField
                name="newsletter-name"
                label={t('newsletterRequest.funnel.nameLabel')}
                inputValue={name}
                onInputChange={(event) =>
                  setName(event.target.value.slice(0, NAME_MAX_LENGTH))
                }
                placeholder={t('newsletterRequest.funnel.namePlaceholder')}
              />
            </NameFieldWrapper>
            <VisuallyHiddenStatus role="status">
              {suggestionSummary}
            </VisuallyHiddenStatus>
            <NameSuggestionList
              keyword={suggestions.keyword}
              requests={suggestions.requests}
              newsletters={suggestions.newsletters}
              isLikePending={isLiking}
              onLike={handleSuggestionLike}
            />
          </>
        )}
        {step === 'link' && (
          <>
            <FunnelTitle
              title={
                <>
                  {t('newsletterRequest.funnel.linkTitleLine1', {
                    name: name.trim(),
                  })}
                  <br />
                  {t('newsletterRequest.funnel.linkTitleLine2', {
                    name: name.trim(),
                  })}
                </>
              }
              description={t('newsletterRequest.funnel.linkDescription')}
            />
            <InputField
              name="newsletter-url"
              label={t('newsletterRequest.funnel.linkLabel')}
              type="url"
              inputMode="url"
              inputValue={url}
              onInputChange={handleUrlChange}
              placeholder="https://"
              errorString={urlError}
              ref={urlInputRef}
            />
            {registeredNewsletterId && (
              <>
                <RegisteredNotice
                  ref={registeredNoticeRef}
                  role="status"
                  tabIndex={-1}
                >
                  {t('newsletterRequest.funnel.linkExists')}
                </RegisteredNotice>
                <RegisteredNewsletterCard
                  newsletterId={registeredNewsletterId}
                  variant="tinted"
                />
              </>
            )}
          </>
        )}
        {step === 'reason' && (
          <>
            <FunnelTitle
              title={
                <>
                  {t('newsletterRequest.funnel.reasonTitleLine1')}
                  <br />
                  {t('newsletterRequest.funnel.reasonTitleLine2')}
                </>
              }
              description={t('newsletterRequest.funnel.reasonDescription')}
            />
            <ReasonField>
              <FieldLabel htmlFor="newsletter-reason">
                {t('newsletterRequest.funnel.reasonLabel')}
              </FieldLabel>
              <ReasonTextarea
                id="newsletter-reason"
                value={reason}
                maxLength={REASON_MAX_LENGTH}
                placeholder={t('newsletterRequest.funnel.reasonPlaceholder')}
                onChange={(event) => setReason(event.target.value)}
              />
              <Counter>
                {reason.length}/{REASON_MAX_LENGTH}
              </Counter>
            </ReasonField>
          </>
        )}
        {step === 'confirm' && (
          <>
            <FunnelTitle
              title={t('newsletterRequest.funnel.confirmTitle')}
              description={t('newsletterRequest.funnel.confirmDescription')}
            />
            <SummaryList>
              <SummaryRow>
                <SummaryTerm>
                  {t('newsletterRequest.funnel.summaryName')}
                </SummaryTerm>
                <SummaryValue>{name.trim()}</SummaryValue>
                <EditButton
                  type="button"
                  disabled={isSubmitLocked}
                  onClick={() => setStep('name')}
                >
                  {t('newsletterRequest.funnel.edit')}
                </EditButton>
              </SummaryRow>
              <SummaryRow>
                <SummaryTerm>
                  {t('newsletterRequest.funnel.summaryLink')}
                </SummaryTerm>
                <SummaryValue>{toHostLabel(url)}</SummaryValue>
                <EditButton
                  type="button"
                  disabled={isSubmitLocked}
                  onClick={() => setStep('link')}
                >
                  {t('newsletterRequest.funnel.edit')}
                </EditButton>
              </SummaryRow>
              <SummaryRow>
                <SummaryTerm>
                  {t('newsletterRequest.funnel.summaryReason')}
                </SummaryTerm>
                <SummaryValue isMuted={!reason.trim()}>
                  {reason.trim() || t('newsletterRequest.funnel.noReason')}
                </SummaryValue>
                <EditButton
                  type="button"
                  disabled={isSubmitLocked}
                  onClick={() => setStep('reason')}
                >
                  {t('newsletterRequest.funnel.edit')}
                </EditButton>
              </SummaryRow>
            </SummaryList>
            <NotifyLabel htmlFor="newsletter-notify">
              {t('newsletterRequest.funnel.notify')}
              <NotifyCheckbox
                id="newsletter-notify"
                type="checkbox"
                checked={isNotificationEnabled}
                disabled={isSubmitLocked}
                onChange={(event) =>
                  setIsNotificationEnabled(event.target.checked)
                }
              />
            </NotifyLabel>
          </>
        )}
      </FunnelLayout>

      {duplicateTarget && (
        <DuplicateRequestSheet
          modalRef={duplicateModal.modalRef}
          isOpen={duplicateModal.isOpen}
          closeModal={duplicateModal.closeModal}
          name={duplicateTarget.name}
          requestCount={duplicateTarget.requestCount}
          relation={duplicateTarget.relation}
          isPending={isLiking}
          onLike={handleLike}
          onViewMine={goToMyRequests}
        />
      )}
    </>
  );
};

export default NewsletterRequestFunnel;

const PrimaryButton = styled(Button)`
  width: 100%;
  height: 52px;

  font: ${({ theme }) => theme.fonts.t6Bold};
`;

const SecondaryButton = styled(Button)`
  width: 100%;
  height: 52px;

  font: ${({ theme }) => theme.fonts.t6Bold};
`;

const TextButton = styled(Button)`
  width: 100%;
  height: 48px;

  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t5Regular};

  text-decoration: underline;
`;

const NameFieldWrapper = styled.div`
  scroll-margin-top: 16px;
`;

const VisuallyHiddenStatus = styled.p`
  overflow: hidden;
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  padding: 0;
  border: 0;

  white-space: nowrap;

  clip: rect(0 0 0 0);
`;

const RegisteredNotice = styled.p`
  color: ${({ theme }) => theme.colors.primaryDark};
  font: ${({ theme }) => theme.fonts.t4Bold};
`;

const ButtonRow = styled.div`
  display: grid;
  gap: 8px;

  grid-template-columns: 1fr 2fr;
`;

const ReasonField = styled.div`
  display: flex;
  gap: 8px;
  flex-direction: column;
`;

const FieldLabel = styled.label`
  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t5Regular};
`;

const ReasonTextarea = styled.textarea`
  height: 132px;
  padding: 12px 16px;
  border: 1px solid ${({ theme }) => theme.colors.stroke};
  border-radius: 12px;

  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t6Regular};

  resize: none;

  &:focus {
    outline: none;
    border-color: ${({ theme }) => theme.colors.primaryBomBom};
  }
`;

const Counter = styled.span`
  align-self: flex-end;

  color: ${({ theme }) => theme.colors.textTertiary};
  font: ${({ theme }) => theme.fonts.t3Regular};

  font-variant-numeric: tabular-nums;
`;

const SummaryList = styled.dl`
  border-top: 1px solid ${({ theme }) => theme.colors.dividers};

  display: flex;
  flex-direction: column;
`;

const SummaryRow = styled.div`
  padding: 16px 0;
  border-bottom: 1px solid ${({ theme }) => theme.colors.dividers};

  display: grid;
  gap: 12px;
  align-items: baseline;

  grid-template-columns: 72px minmax(0, 1fr) auto;
`;

const SummaryTerm = styled.dt`
  color: ${({ theme }) => theme.colors.textTertiary};
  font: ${({ theme }) => theme.fonts.t5Regular};
`;

const SummaryValue = styled.dd<{ isMuted?: boolean }>`
  color: ${({ theme, isMuted }) =>
    isMuted ? theme.colors.textTertiary : theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t6Regular};

  overflow-wrap: anywhere;
`;

const EditButton = styled.button`
  padding: 4px;

  color: ${({ theme }) => theme.colors.textTertiary};
  font: ${({ theme }) => theme.fonts.t4Regular};

  text-decoration: underline;
`;

const NotifyLabel = styled.label`
  padding: 16px;
  border-radius: 12px;

  display: flex;
  align-items: center;
  justify-content: space-between;

  background-color: ${({ theme }) => theme.colors.disabledBackground};
  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t5Regular};
`;

const NotifyCheckbox = styled.input`
  width: 20px;
  height: 20px;

  accent-color: ${({ theme }) => theme.colors.primaryBomBom};
`;

const DoneContainer = styled.div`
  width: 100%;
  max-width: 560px;
  margin: 0 auto;
  padding: 48px 4px 24px;

  display: flex;
  gap: 24px;
  flex-direction: column;
`;

const DoneHeroWrapper = styled.div`
  display: flex;
  gap: 16px;
  flex-direction: column;
  align-items: center;

  text-align: center;
`;

const CheckCircle = styled.div`
  width: 72px;
  height: 72px;
  border-radius: 50%;

  display: flex;
  align-items: center;
  justify-content: center;

  background-color: ${({ theme }) => theme.colors.primaryBomBom};
  color: ${({ theme }) => theme.colors.white};
`;

const ElapsedBox = styled.span`
  padding: 4px 12px;
  border-radius: 999px;

  display: inline-flex;
  gap: 4px;
  align-items: center;

  background-color: ${({ theme }) => theme.colors.primaryInfo};
  color: ${({ theme }) => theme.colors.primaryDark};
  font: ${({ theme }) => theme.fonts.t4Bold};

  font-variant-numeric: tabular-nums;
`;

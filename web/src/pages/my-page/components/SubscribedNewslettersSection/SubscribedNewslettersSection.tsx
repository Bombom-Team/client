import { Modal, useModal } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useQuery } from '@tanstack/react-query';
import { useId, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Trans, useTranslation } from 'react-i18next';
import MaeilMailSubscriptionCard from './MaeilMailSubscriptionCard';
import MySubscriptionCard from './MySubscriptionCard';
import NewsletterUnsubscribeModal from './NewsletterUnsubscribeModal';
import SubscriptionGroup from './SubscriptionGroup';
import SubscriptionSheet from './SubscriptionSheet';
import { useUnsubscribe } from '../../hooks/useUnsubscribe';
import { groupSubscriptions } from '../../utils/subscriptionGroups';
import { queries } from '@/apis/queries';
import { useLocale } from '@/libs/i18n/useLocale';
import { observeExposure } from '@/libs/posthog/exposure';
import { trackPostHogEvent } from '@/libs/posthog/posthog';
import { useTrackedView } from '@/libs/posthog/useTrackedView';
import EmptyLetterCard from '@/pages/today/components/EmptyLetterCard/EmptyLetterCard';
import { openExternalLink } from '@/utils/externalLink';
import type { SubscribedNewsletterResponse } from '@/apis/members/members.api';
import type { Device } from '@bombom/shared/ui-web';

const NATIVE_NEWSLETTER_SOURCE = 'MAEIL_MAIL' as const;

interface SubscribedNewslettersSectionProps {
  device: Device;
}

const SubscribedNewslettersSection = ({
  device,
}: SubscribedNewslettersSectionProps) => {
  const { t } = useTranslation();
  const sheetTitleId = useId();
  const countRef = useRef(0);
  const [actionType, setActionType] = useState<
    'UNSUBSCRIBE' | 'MANUAL' | 'REMOVE'
  >('UNSUBSCRIBE');

  const language = useLocale();
  const { data: newsletters = [], isSuccess: loaded } = useQuery({
    ...queries.mySubscriptions.list({ language }),
    refetchInterval: () => {
      if (countRef.current >= 60) return false;
      countRef.current += 1;
      return 5 * 1000;
    },
  });

  // 구독을 정리할 때 판단할 수 있도록 뉴스레터별 보관함·하이라이트 수를 함께 보여 준다
  const { data: articleStatistics } = useQuery(
    queries.articlesStatisticsNewsletters({}),
  );
  const { data: highlightStatistics } = useQuery(
    queries.highlightStatisticsNewsletter(),
  );
  const articleCounts = useMemo(
    () =>
      new Map(
        articleStatistics?.newsletters.map(({ id, articleCount }) => [
          id,
          articleCount,
        ]),
      ),
    [articleStatistics],
  );
  const highlightCounts = useMemo(
    () =>
      new Map(
        highlightStatistics?.newsletters.map(({ id, highlightCount }) => [
          id,
          highlightCount,
        ]),
      ),
    [highlightStatistics],
  );
  const groups = groupSubscriptions(newsletters, articleCounts);
  // 이미 구독을 끊은 뉴스레터의 아티클은 빼고, 구독 중인 뉴스레터의 보관함 수만 더한다
  const subscribedArticleCount = newsletters.reduce(
    (sum, { newsletterId }) => sum + (articleCounts.get(newsletterId) ?? 0),
    0,
  );

  const { selectedSubscriptionId, selectNewsletter, confirmUnsubscribe } =
    useUnsubscribe();
  const { modalRef, openModal, closeModal, isOpen } = useModal({
    onClose: () => {
      selectNewsletter(null);
    },
  });
  const [sheetSubscriptionId, setSheetSubscriptionId] = useState<number | null>(
    null,
  );
  const {
    modalRef: sheetRef,
    openModal: openSheet,
    closeModal: closeSheet,
    isOpen: isSheetOpen,
  } = useModal();

  useTrackedView(
    'subscription_list_viewed',
    { count: newsletters.length },
    loaded,
  );

  const findNewsletter = (subscriptionId: number | null) =>
    newsletters.find(
      (newsletter) => newsletter.subscriptionId === subscriptionId,
    );
  const getNewsletterId = (subscriptionId: number | null) =>
    findNewsletter(subscriptionId)?.newsletterId;

  const handleUnsubscribeRequest = (subscriptionId: number) => {
    trackPostHogEvent('newsletter_unsubscribe_started', {
      newsletter_id: getNewsletterId(subscriptionId),
    });
    setActionType('UNSUBSCRIBE');
    selectNewsletter(subscriptionId);
    openModal();
  };

  // 봄봄이 대신 취소하지 못한 뉴스레터는 발행처 페이지로 안내한 뒤 목록 제거 확인으로 넘어간다
  const handleManualUnsubscribeRequest = (subscriptionId: number) => {
    setActionType('MANUAL');
    selectNewsletter(subscriptionId);
    openModal();
  };

  const handleSheetOpen = (subscriptionId: number) => {
    setSheetSubscriptionId(subscriptionId);
    openSheet();
  };

  // 시트의 버튼은 시트를 닫고 확인 모달로 이어진다
  const continueFromSheet = (next: () => void) => () => {
    closeSheet();
    next();
  };

  const getSheetContent = (newsletter: SubscribedNewsletterResponse) => {
    const { subscriptionId, status, unsubscribeUrl } = newsletter;
    if (status === 'UNSUBSCRIBE_FAILED')
      return {
        notice: t('my.subscriptions.manualRequired'),
        actions: [
          {
            label: t('my.subscriptions.unsubscribeManually'),
            isAttention: true,
            onClick: continueFromSheet(() =>
              handleManualUnsubscribeRequest(subscriptionId),
            ),
          },
        ],
      };
    if (status === 'UNSUBSCRIBING')
      return { notice: t('my.subscriptions.sheet.unsubscribing') };
    // 취소 링크가 없는 뉴스레터는 봄봄에서 취소할 수 없어, 메일에서 직접 수신 거부하도록 안내한다
    if (!unsubscribeUrl)
      return {
        notice: (
          <Trans
            i18nKey="my.subscriptions.sheet.unsupported"
            components={{ highlight: <NoticeHighlight /> }}
          />
        ),
      };
    return {
      actions: [
        {
          label: t('my.subscriptions.unsubscribe'),
          onClick: continueFromSheet(() =>
            handleUnsubscribeRequest(subscriptionId),
          ),
        },
      ],
    };
  };

  const sheetNewsletter = findNewsletter(sheetSubscriptionId);

  const openUnsubscribePage = () => {
    const newsletter = findNewsletter(selectedSubscriptionId);
    if (newsletter?.unsubscribeUrl) {
      trackPostHogEvent('unsubscribe_external_clicked', {
        newsletter_id: newsletter.newsletterId,
      });
      openExternalLink(newsletter.unsubscribeUrl);
    }
    setActionType('REMOVE');
  };

  const confirmUnsubscribeNewsletter = () => {
    confirmUnsubscribe({
      newsletterId: getNewsletterId(selectedSubscriptionId),
      isRemoval: actionType === 'REMOVE',
    });
    closeModal();
  };

  const handleModalConfirm = () => {
    if (actionType === 'MANUAL') {
      openUnsubscribePage();
      return;
    }
    confirmUnsubscribeNewsletter();
  };

  return (
    <>
      <Container
        ref={observeExposure('my_page_section_viewed', {
          section: 'subscriptions',
        })}
        isPC={device === 'pc'}
      >
        <Header>
          <Title>{t('my.tabs.newsletters')}</Title>
          {newsletters.length > 0 && (
            <Summary>
              {t('my.subscriptions.summary', {
                count: newsletters.length,
                articleCount: subscribedArticleCount.toLocaleString(),
              })}
            </Summary>
          )}
        </Header>
        <ContentWrapper>
          <NoticeBox aria-label={t('my.subscriptions.noticeLabel')}>
            {t('my.subscriptions.notice')}
          </NoticeBox>

          {newsletters.length > 0
            ? groups.map(({ key, newsletters: groupedNewsletters }) => (
                <SubscriptionGroup
                  key={key}
                  title={t(`my.subscriptions.groups.${key}`)}
                  count={groupedNewsletters.length}
                >
                  {groupedNewsletters.map((newsletter) => {
                    const counts = {
                      articleCount:
                        articleCounts.get(newsletter.newsletterId) ?? 0,
                      highlightCount:
                        highlightCounts.get(newsletter.newsletterId) ?? 0,
                    };
                    return newsletter.newsletterSource ===
                      NATIVE_NEWSLETTER_SOURCE ? (
                      <MaeilMailSubscriptionCard
                        key={newsletter.newsletterId}
                        newsletter={newsletter}
                        {...counts}
                      />
                    ) : (
                      <MySubscriptionCard
                        key={newsletter.newsletterId}
                        newsletter={newsletter}
                        {...counts}
                        onOpen={handleSheetOpen}
                        onUnsubscribe={handleUnsubscribeRequest}
                        onManualUnsubscribe={handleManualUnsubscribeRequest}
                      />
                    );
                  })}
                </SubscriptionGroup>
              ))
            : loaded && <EmptyLetterCard variant="subscription" />}
        </ContentWrapper>
      </Container>
      {createPortal(
        <Modal
          trackingName="subscription_manage"
          modalRef={sheetRef}
          closeModal={closeSheet}
          isOpen={isSheetOpen}
          position="bottom"
          showCloseButton={false}
          aria-labelledby={sheetTitleId}
        >
          {sheetNewsletter && (
            <SubscriptionSheet
              titleId={sheetTitleId}
              newsletterId={sheetNewsletter.newsletterId}
              imageUrl={sheetNewsletter.imageUrl}
              name={sheetNewsletter.name}
              description={sheetNewsletter.description}
              {...getSheetContent(sheetNewsletter)}
              onClose={closeSheet}
            />
          )}
        </Modal>,
        document.body,
      )}
      {createPortal(
        <Modal
          trackingName="unsubscribe"
          modalRef={modalRef}
          closeModal={closeModal}
          isOpen={isOpen}
          showCloseButton={false}
        >
          <NewsletterUnsubscribeModal
            onConfirm={handleModalConfirm}
            onAlreadyDone={() => setActionType('REMOVE')}
            onClose={closeModal}
            type={actionType}
          />
        </Modal>,

        document.body,
      )}
    </>
  );
};

export default SubscribedNewslettersSection;

// 모바일은 마이페이지에서 들어가는 화면들과 제목 아래 간격(20px)을 맞춘다
const Container = styled.div<{ isPC: boolean }>`
  display: flex;
  gap: ${({ isPC }) => (isPC ? 16 : 20)}px;
  flex: 1;
  flex-direction: column;
`;

// 넓은 화면에서 이름과 오른쪽 꺾쇠가 너무 멀어지지 않게 폭을 제한한다
const ContentWrapper = styled.div`
  max-width: 720px;

  display: flex;
  gap: 20px;
  flex: 1;
  flex-direction: column;
`;

// 요약은 제목의 설명이라 제목 바로 아래에 붙인다
const Header = styled.div`
  display: flex;
  gap: 4px;
  flex-direction: column;
`;

const Summary = styled.p`
  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t5Regular};
`;

const Title = styled.h2`
  margin: 0;

  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t9Bold};
`;

const NoticeBox = styled.aside`
  padding: 12px 16px;
  border-radius: 12px;

  background-color: ${({ theme }) => theme.colors.backgroundHover};
  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t4Regular};

  word-break: keep-all;
`;

// 메일에서 찾아야 하는 단어를 강조한다. 누르는 요소로 보이지 않게 주황은 쓰지 않는다
const NoticeHighlight = styled.strong`
  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t4Bold};
`;

import { ChevronIcon, useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useQuery } from '@tanstack/react-query';
import { createFileRoute, Link } from '@tanstack/react-router';
import { t } from 'i18next';
import { useTranslation } from 'react-i18next';
import { queries } from '@/apis/queries';
import MobileDetailHeader from '@/components/Header/MobileDetailHeader';
import { getCurrentLocale } from '@/libs/i18n/currentLocale';
import { useLocale } from '@/libs/i18n/useLocale';
import { useTrackedView } from '@/libs/posthog/useTrackedView';
import NoticeCategoryLabel from '@/pages/notice/components/NoticeCategoryLabel';
import NoticeContent from '@/pages/notice/components/NoticeContent';
import NoticeNeighborNav from '@/pages/notice/components/NoticeNeighborNav';
import { NOTICE_LIST_SIZE } from '@/pages/notice/constants/notice';
import { formatLongDate } from '@/utils/date';
import { throwNotFoundForApiError } from '@/utils/routeError';

// 기사 상세와 같은 읽기 폭. admin 공지 에디터도 이 폭으로 고정되어 있다
const NOTICE_MAX_WIDTH = 700;

export const Route = createFileRoute('/_bombom/notice/$noticeId')({
  loader: async ({ context, params }) => {
    try {
      const notice = await context.queryClient.ensureQueryData(
        queries.notice({
          noticeId: Number(params.noticeId),
          language: getCurrentLocale(),
        }),
      );

      return { notice };
    } catch (error) {
      return throwNotFoundForApiError(error, [400, 404]);
    }
  },
  head: () => ({
    meta: [
      {
        title: t('meta.title.notice'),
      },
      {
        name: 'robots',
        content: 'noindex, nofollow',
      },
    ],
  }),
  component: NoticeDetailPage,
});

function NoticeDetailPage() {
  const { t } = useTranslation();
  const locale = useLocale();
  const { notice: loadedNotice } = Route.useLoaderData();
  const { noticeId } = Route.useParams();
  const device = useDevice();
  const isMobile = device !== 'pc';
  const language = useLocale();
  // loader는 언어가 바뀌어도 다시 실행되지 않아, 화면 언어로 다시 조회한 본문을 쓴다
  const { data: notice = loadedNotice } = useQuery(
    queries.notice({ noticeId: Number(noticeId), language }),
  );
  const { data: notices } = useQuery(
    queries.notices({ size: NOTICE_LIST_SIZE, language }),
  );

  // 목록은 최신순이므로 앞이 더 최근 공지다
  const noticeList = notices?.content ?? [];
  useTrackedView('notice_viewed', { notice_id: notice.noticeId }, true);
  const currentIndex = noticeList.findIndex(
    ({ noticeId }) => noticeId === notice.noticeId,
  );
  const newerNotice =
    currentIndex > 0 ? noticeList[currentIndex - 1] : undefined;
  const olderNotice =
    currentIndex >= 0 ? noticeList[currentIndex + 1] : undefined;

  return (
    <>
      {isMobile && <MobileDetailHeader />}

      <Container isMobile={isMobile}>
        {!isMobile && (
          <BackLink to="/notice">
            <ChevronIcon width={20} height={20} direction="left" />
            {t('notice.title')}
          </BackLink>
        )}

        <Article isMobile={isMobile}>
          <Header isMobile={isMobile}>
            <NoticeCategoryLabel categoryName={notice.categoryName} />
            <Title isMobile={isMobile}>{notice.title}</Title>
            <DateText isMobile={isMobile} dateTime={notice.createdAt}>
              {formatLongDate(new Date(notice.createdAt), locale)}
            </DateText>
          </Header>

          <NoticeContent content={notice.content} />
        </Article>

        <NoticeNeighborNav
          newerNotice={newerNotice}
          olderNotice={olderNotice}
        />

        {/* 링크로 바로 들어오면 모바일 뒤로 가기로 목록에 갈 수 없어 모바일에도 둔다 */}
        <ListLink to="/notice">{t('notice.backToList')}</ListLink>
      </Container>
    </>
  );
}

const Container = styled.div<{ isMobile: boolean }>`
  width: 100%;
  max-width: ${NOTICE_MAX_WIDTH}px;
  padding: ${({ isMobile }) => (isMobile ? '12px 0 24px' : '0 0 56px')};

  display: flex;
  flex-direction: column;
`;

const BackLink = styled(Link)`
  height: 44px;
  margin-bottom: 24px;

  display: flex;
  gap: 4px;
  align-items: center;
  align-self: flex-start;

  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t5Regular};
`;

const Article = styled.article<{ isMobile: boolean }>`
  margin-bottom: ${({ isMobile }) => (isMobile ? '32px' : '48px')};
`;

const Header = styled.header<{ isMobile: boolean }>`
  margin-bottom: ${({ isMobile }) => (isMobile ? '24px' : '32px')};
  padding-bottom: ${({ isMobile }) => (isMobile ? '24px' : '32px')};
  border-bottom: 1px solid ${({ theme }) => theme.colors.dividers};

  display: flex;
  gap: ${({ isMobile }) => (isMobile ? '8px' : '12px')};
  flex-direction: column;
  align-items: flex-start;
`;

const Title = styled.h1<{ isMobile: boolean }>`
  font: ${({ theme, isMobile }) =>
    isMobile ? theme.fonts.t9Bold : theme.fonts.t11Bold};
  word-break: keep-all;
`;

const DateText = styled.time<{ isMobile: boolean }>`
  color: ${({ theme }) => theme.colors.textTertiary};
  font: ${({ theme, isMobile }) =>
    isMobile ? theme.fonts.t4Regular : theme.fonts.t5Regular};
`;

const ListLink = styled(Link)`
  height: 48px;
  margin-top: 32px;
  padding: 0 28px;
  border: 1px solid ${({ theme }) => theme.colors.stroke};
  border-radius: 24px;

  display: flex;
  align-items: center;
  align-self: center;

  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t6Regular};
`;

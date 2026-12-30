import { theme } from '@bombom/shared/theme';
import { useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { createFileRoute } from '@tanstack/react-router';
import { t } from 'i18next';
import { useTranslation } from 'react-i18next';
import { PC_CONTENT_MAX_WIDTH } from '@/components/PageLayout/PageLayout.constants';
import { observeExposure, trackCardClick } from '@/libs/posthog/exposure';
import { useTrackedView } from '@/libs/posthog/useTrackedView';
import {
  GUIDE_MAIL_STORAGE_KEY,
  getGuideMails,
} from '@/pages/guide-detail/constants/guideMail';
import QuickMenu from '@/pages/storage/components/QuickMenu/QuickMenu';
import ArticleCard from '@/pages/today/components/ArticleCard/ArticleCard';
import { createStorage } from '@/utils/localStorage';
import type { LocalGuideMail } from '@/types/guide';
import type { Device } from '@bombom/shared/ui-web';
import HelpIcon from '#/assets/svg/help.svg';

export const Route = createFileRoute('/_bombom/_main/guide')({
  head: () => ({
    meta: [
      {
        name: 'robots',
        content: 'noindex, nofollow',
      },
      {
        title: t('meta.title.guide'),
      },
    ],
  }),
  component: GuidePage,
});

function GuidePage() {
  const { t } = useTranslation();
  const guideMailReadMailIds =
    createStorage<LocalGuideMail>(GUIDE_MAIL_STORAGE_KEY).get()?.readMailIds ??
    [];

  const guideArticles = getGuideMails().map((article) => {
    return {
      ...article,
      isRead: guideMailReadMailIds.includes(article.articleId),
    };
  });

  const device = useDevice();
  const isPC = device === 'pc';
  useTrackedView(
    'guide_list_viewed',
    { count: guideArticles?.length },
    !!guideArticles,
  );
  if (!guideArticles) return null;

  return (
    <Container isPC={isPC}>
      <TitleWrapper>
        {isPC && <GuideIcon fill={theme.colors.white} />}
        <Title isPC={isPC}>{t('archive.guide.title')}</Title>
      </TitleWrapper>

      <ContentWrapper device={device}>
        <SidebarSection device={device}>
          <QuickMenu />
        </SidebarSection>

        <ArticleList>
          {guideArticles.map((article, index) => (
            <li
              ref={observeExposure('article_impression', {
                position: index + 1,
                article_id: article.articleId,
                is_read: article.isRead,
                section: 'guide',
                content_type: 'guide',
              })}
              key={article.articleId}
            >
              <ArticleCard
                onClick={() => {
                  trackCardClick('article_clicked', {
                    position: index + 1,
                    article_id: article.articleId,
                    is_read: article.isRead,
                    section: 'guide',
                    content_type: 'guide',
                  });
                }}
                data={{ ...article, isBookmarked: false }}
                readVariant="badge"
                canBookmark={false}
                to={`/articles/guide/${article.articleId}`}
              />
            </li>
          ))}
        </ArticleList>
      </ContentWrapper>
    </Container>
  );
}

// 모바일은 마이페이지에서 들어가는 화면들과 제목 아래 간격(20px)을 맞춘다
const Container = styled.div<{ isPC: boolean }>`
  width: 100%;
  max-width: ${PC_CONTENT_MAX_WIDTH}px;

  display: flex;
  gap: ${({ isPC }) => (isPC ? 24 : 20)}px;
  flex-direction: column;
  align-items: flex-start;
  justify-content: center;
`;

const TitleWrapper = styled.div`
  display: flex;
  gap: 8px;
  align-items: center;
`;

// 모바일은 하단 탭 위에 쌓인 화면이라 마이페이지 하위 화면과 같은 제목 크기를 쓴다
const Title = styled.h1<{ isPC: boolean }>`
  font: ${({ isPC, theme }) => (isPC ? theme.fonts.t11Bold : theme.fonts.t9Bold)};
`;

const GuideIcon = styled(HelpIcon)`
  width: 36px;
  height: 36px;
  padding: 8px;
  border-radius: 50%;

  display: flex;
  align-items: center;
  justify-content: center;

  background-color: ${({ theme }) => theme.colors.primaryBomBom};
  color: ${({ theme }) => theme.colors.white};
  text-align: center;
`;

const ContentWrapper = styled.div<{ device: Device }>`
  width: 100%;

  display: flex;
  gap: ${({ device }) => (device === 'pc' ? '32px' : '20px')};
  flex-direction: ${({ device }) => (device === 'pc' ? 'row' : 'column')};
`;

const SidebarSection = styled.div<{ device: Device }>`
  width: ${({ device }) => (device === 'pc' ? '320px' : '100%')};

  display: flex;
  gap: 20px;
  flex-direction: column;

  order: ${({ device }) => (device === 'pc' ? 2 : 0)};
`;

const ArticleList = styled.ul`
  width: 100%;

  display: flex;
  gap: 16px;
  flex: 1;
  flex-direction: column;

  order: 1;
`;

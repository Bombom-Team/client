import styled from '@emotion/styled';
import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import EmptyUnreadCard from '../EmptyUnreadCard/EmptyUnreadCard';
import NewsletterItemCard from '../NewsletterItemCard/NewsletterItemCard';
import { queries } from '@/apis/queries';
import { formatDate } from '@/utils/date';

interface TodayUnreadArticlesSectionProps {
  articleId: number;
}

const TodayUnreadArticlesSection = ({
  articleId,
}: TodayUnreadArticlesSectionProps) => {
  const { t } = useTranslation();
  const today = useMemo(() => new Date(), []);
  const { data: todayArticles } = useQuery(
    queries.articles({ date: formatDate(today, '-') }),
  );

  const unreadArticles = todayArticles?.content?.filter(
    (article) => !article.isRead && article.articleId !== articleId,
  );

  return (
    <Container>
      <TodayArticleTitle>{t('detail.todayUnread.title')}</TodayArticleTitle>
      {unreadArticles?.length && unreadArticles.length > 0 ? (
        <TodayArticleList>
          {unreadArticles.map((article, index) => (
            <NewsletterItemCard
              position={index + 1}
              key={article.articleId}
              data={article}
            />
          ))}
        </TodayArticleList>
      ) : (
        <EmptyUnreadCard />
      )}
    </Container>
  );
};

export default TodayUnreadArticlesSection;

const Container = styled.section`
  width: 100%;

  display: flex;
  gap: 12px;
  flex-direction: column;
`;

const TodayArticleTitle = styled.h3`
  align-self: flex-start;

  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t7Bold};
`;

const TodayArticleList = styled.div`
  display: grid;
  gap: 20px;
  justify-items: center;

  grid-template-columns: repeat(2, 1fr);
`;

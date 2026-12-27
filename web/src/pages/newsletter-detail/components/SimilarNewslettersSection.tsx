import styled from '@emotion/styled';
import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import SimilarNewsletterCard from './SimilarNewsletterCard';
import { queries } from '@/apis/queries';
import { useLocale } from '@/libs/i18n/useLocale';

interface SimilarNewslettersSectionProps {
  currentNewsletterId: number;
  currentCategoryId: number;
}

const SimilarNewslettersSection = ({
  currentNewsletterId,
  currentCategoryId,
}: SimilarNewslettersSectionProps) => {
  const { t } = useTranslation();
  const language = useLocale();
  const { data } = useQuery(queries.newsletters({ language }));

  const similarNewsletters = useMemo(() => {
    if (!data?.newsletters) return [];
    // 상세 응답에 카테고리 ID가 없는 이전 서버에서는 목록에서 같은 뉴스레터를 찾는다.
    const categoryId =
      currentCategoryId ??
      data.newsletters.find(
        (newsletter) => newsletter.newsletterId === currentNewsletterId,
      )?.categoryId;
    if (categoryId == null) return [];

    return data.newsletters.filter(
      (newsletter) =>
        newsletter.categoryId === categoryId &&
        newsletter.newsletterId !== currentNewsletterId,
    );
  }, [data?.newsletters, currentCategoryId, currentNewsletterId]);

  if (similarNewsletters.length === 0) return null;

  return (
    <Container>
      <Header>{t('newsletterDetail.similarNewsletters')}</Header>
      <List>
        {similarNewsletters.map((newsletter, index) => (
          <ListItem key={newsletter.newsletterId} isFirst={index === 0}>
            <SimilarNewsletterCard newsletter={newsletter} />
          </ListItem>
        ))}
      </List>
    </Container>
  );
};

export default SimilarNewslettersSection;

const Container = styled.section`
  margin-bottom: 24px;
  padding: 16px;
  border: 1px solid ${({ theme }) => theme.colors.stroke};
  border-radius: 8px;

  display: flex;
  gap: 12px;
  flex-direction: column;

  background: ${({ theme }) => theme.colors.white};
`;

const Header = styled.h3`
  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t6Bold};
`;

const List = styled.ul`
  display: flex;
  flex-direction: column;
`;

const ListItem = styled.li<{ isFirst: boolean }>`
  border-top: ${({ isFirst, theme }) =>
    isFirst ? 'none' : `1px solid ${theme.colors.dividers}`};
`;

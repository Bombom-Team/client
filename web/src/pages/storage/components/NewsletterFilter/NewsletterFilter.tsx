import { theme } from '@bombom/shared/theme';
import { useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useTranslation } from 'react-i18next';
import Badge from '@/components/Badge/Badge';
import Tab from '@/components/Tab/Tab';
import Tabs from '@/components/Tabs/Tabs';
import { useSearchParamState } from '@/hooks/useSearchParamState';
import { trackPostHogEvent } from '@/libs/posthog/posthog';
import type {
  BookmarkFilters,
  HighlightFilters,
  NewsletterFilters,
} from '@/types/articles';
import NewsIcon from '#/assets/svg/news.svg';

type Newsletter =
  | NewsletterFilters['newsletters'][0]
  | BookmarkFilters['newsletters'][0]
  | HighlightFilters['newsletters'][0];

interface NewsLetterFilterProps {
  filters: NewsletterFilters | BookmarkFilters | HighlightFilters;
}

function NewsLetterFilter({ filters }: NewsLetterFilterProps) {
  const { t } = useTranslation();
  const device = useDevice();
  const [selectedNewsletterId, setSelectedNewsletterId] = useSearchParamState<
    number | null
  >('newsletterId', {
    defaultValue: null,
  });

  const isNewsletterFilter = (
    newsletter: Newsletter,
  ): newsletter is NewsletterFilters['newsletters'][0] =>
    'articleCount' in newsletter;

  const isBookmarkFilter = (
    newsletter: Newsletter,
  ): newsletter is BookmarkFilters['newsletters'][0] =>
    'bookmarkCount' in newsletter;

  const newsletterFiltersWithAll = [
    {
      id: null,
      name: t('storage.filter.all'),
      articleCount: filters?.totalCount ?? 0,
      imageUrl: '',
    },
    ...(filters?.newsletters
      .map((newsletter) => ({
        ...newsletter,
        articleCount: isNewsletterFilter(newsletter)
          ? newsletter.articleCount
          : isBookmarkFilter(newsletter)
            ? newsletter.bookmarkCount
            : newsletter.highlightCount,
      }))
      .filter((newsletter) => newsletter.articleCount !== 0) ?? []),
  ];

  const handleSelectNewsletterId = (id: number | null) => {
    if (id === selectedNewsletterId) return;
    trackPostHogEvent(
      location.pathname === '/memo'
        ? 'memo_filter_applied'
        : 'storage_filter_changed',
      { newsletter_id: id ?? undefined, is_all: id == null },
    );
    setSelectedNewsletterId(id);
  };

  return (
    <Container
      aria-label={t('storage.filter.title')}
      isPc={device === 'pc'}
      isMobile={device === 'mobile'}
    >
      {device === 'pc' && (
        <TitleWrapper>
          <IconWrapper>
            <NewsIcon width={16} height={16} color={theme.colors.white} />
          </IconWrapper>
          <Title>{t('storage.filter.title')}</Title>
        </TitleWrapper>
      )}
      <StyledTabs
        direction={device === 'pc' ? 'vertical' : 'horizontal'}
        isMobile={device === 'mobile'}
      >
        {newsletterFiltersWithAll.map(
          ({ name, articleCount, imageUrl, id }) => (
            <Tab
              key={name}
              value={id ?? null}
              label={name}
              selected={selectedNewsletterId === id}
              onTabSelect={handleSelectNewsletterId}
              StartComponent={
                imageUrl ? <NewsLetterImage src={imageUrl} /> : null
              }
              EndComponent={<Badge text={String(articleCount)} />}
              textAlign={device === 'pc' ? 'start' : 'center'}
            />
          ),
        )}
      </StyledTabs>
    </Container>
  );
}

export default NewsLetterFilter;

export const Container = styled.nav<{ isPc: boolean; isMobile: boolean }>`
  width: 100%;
  padding: ${({ isPc, isMobile }) => {
    if (isPc) return '16px';
    return isMobile ? '0 0 8px' : 0;
  }};
  border: ${({ isPc, theme }) =>
    isPc ? `1px solid ${theme.colors.stroke}` : 'none'};
  border-radius: 20px;

  display: flex;
  gap: 20px;
  flex-direction: column;
`;

export const TitleWrapper = styled.div`
  display: flex;
  gap: 10px;
  align-items: center;
  justify-content: flex-start;
`;

export const IconWrapper = styled.div`
  padding: 8px;
  border-radius: 50%;

  display: flex;
  align-items: center;
  justify-content: center;

  background-color: ${({ theme }) => theme.colors.primaryBomBom};
`;

export const Title = styled.h3`
  font: ${({ theme }) => theme.fonts.t7Bold};
`;

export const NewsLetterImage = styled.img`
  width: 24px;
  height: 24px;
  border-radius: 50%;

  flex-shrink: 0;

  object-fit: cover;
`;

export const StyledTabs = styled(Tabs)<{ isMobile: boolean }>`
  padding-bottom: ${({ isMobile }) => (isMobile ? 0 : '8px')};
  overflow-x: auto;

  &::-webkit-scrollbar {
    height: 4px;
  }

  &::-webkit-scrollbar-track {
    background: transparent;
  }

  &::-webkit-scrollbar-thumb {
    border-radius: 2px;
    background: ${({ theme }) => theme.colors.stroke};
  }
`;

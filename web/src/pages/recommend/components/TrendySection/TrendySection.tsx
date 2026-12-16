import { useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useQuery } from '@tanstack/react-query';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import NewsletterList from './NewsletterList';
import { queries } from '@/apis/queries';
import Chip from '@/components/Chip/Chip';
import ImageInfoCardSkeleton from '@/components/ImageInfoCard/ImageInfoCardSkeleton';
import SearchInput from '@/components/SearchInput/SearchInput';
import { NEWSLETTER_COUNT } from '@/constants/newsletter';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { useNewsletterCategoryName } from '@/hooks/useNewsletterCategoryName';
import { trackEvent } from '@/libs/googleAnalytics/gaEvents';
import { useLocale } from '@/libs/i18n/useLocale';
import { observeExposure } from '@/libs/posthog/exposure';
import { trackPostHogEvent } from '@/libs/posthog/posthog';
import { useListId } from '@/libs/posthog/useListId';
import { useTrackedView } from '@/libs/posthog/useTrackedView';
import type { Newsletter } from '@/types/newsletter';
import type { Device } from '@bombom/shared/ui-web';
import type { ChangeEvent } from 'react';
import CloseIcon from '#/assets/svg/close.svg';
import ReadingGlassesIcon from '#/assets/svg/reading-glasses.svg';
import TrendingUpIcon from '#/assets/svg/trending-up.svg';

const ALL_NEWSLETTERS = '전체';

const TrendySection = () => {
  const { t } = useTranslation();
  const getCategoryName = useNewsletterCategoryName();
  const device = useDevice();
  const [selectedCategory, setSelectedCategory] =
    useState<string>(ALL_NEWSLETTERS);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isSearchExpanded, setIsSearchExpanded] = useState<boolean>(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const language = useLocale();
  const { data, isLoading } = useQuery(queries.newsletters({ language }));

  const categories = useMemo(() => data?.categories ?? [], [data?.categories]);
  const newsletters = useMemo(
    () => data?.newsletters ?? [],
    [data?.newsletters],
  );

  const filteredNewsletters = newsletters
    ?.filter(
      (newsletter) =>
        selectedCategory === ALL_NEWSLETTERS ||
        newsletter.category === selectedCategory,
    )
    .filter(
      (newsletter) =>
        searchQuery === '' ||
        newsletter.name.toLowerCase().includes(searchQuery.toLowerCase()),
    );

  const settled = useDebouncedValue(searchQuery, 500);
  const listId = useListId([selectedCategory, searchQuery]);
  useTrackedView(
    'newsletter_search_performed',
    {
      list_id: listId,
      result_count: filteredNewsletters.length,
      query_length: Math.ceil(settled.length / 5) * 5,
    },
    !!data && !!settled && settled === searchQuery,
  );
  const handleSearchInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (selectedCategory !== ALL_NEWSLETTERS)
      setSelectedCategory(ALL_NEWSLETTERS);

    setSearchQuery(e.target.value);
  };

  const handleCardClick = (newsletter: Newsletter) => {
    if (newsletter.source === 'MAEIL_MAIL') return;

    trackEvent({
      category: 'Newsletter',
      action: '뉴스레터 카드 클릭',
      label: newsletter.name ?? 'Unknown Newsletter',
    });
  };

  useEffect(() => {
    if (isSearchExpanded && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [isSearchExpanded]);

  return (
    <Container
      ref={observeExposure('recommend_section_viewed', { section: 'trending' })}
    >
      <SectionHeader>
        <HeaderLeft>
          <SectionIconBox>
            <TrendingUpIcon width={16} height={16} />
          </SectionIconBox>
          <SectionTitle>{t('recommend.trendy.title')}</SectionTitle>
        </HeaderLeft>
        <SearchIconButton
          onClick={() => {
            trackPostHogEvent('newsletter_search_opened', {});
            setIsSearchExpanded(true);
          }}
          aria-label={t('recommend.trendy.openSearch')}
        >
          <ReadingGlassesIcon width={20} height={20} />
        </SearchIconButton>
        <ExpandableSearchContainer isExpanded={isSearchExpanded}>
          <SearchInput
            ref={searchInputRef}
            placeholder={t('recommend.trendy.searchPlaceholder')}
            value={searchQuery}
            onChange={handleSearchInputChange}
            onBlur={() => {
              if (searchQuery !== '') return;

              setIsSearchExpanded(false);
            }}
            aria-label={t('recommend.trendy.searchLabel')}
          />
          <CloseButton
            onClick={() => {
              setIsSearchExpanded(false);
              setSearchQuery('');
            }}
            aria-label={t('recommend.trendy.closeSearch')}
          >
            <CloseIcon width={20} height={20} />
          </CloseButton>
        </ExpandableSearchContainer>
      </SectionHeader>
      <TagContainer>
        <Chip
          key="all"
          text={t('recommend.trendy.all')}
          selected={selectedCategory === ALL_NEWSLETTERS}
          onSelect={() => {
            if (selectedCategory !== ALL_NEWSLETTERS)
              trackPostHogEvent('newsletter_category_selected', {
                is_all: true,
              });
            setSelectedCategory(ALL_NEWSLETTERS);
          }}
          aria-label={t('recommend.trendy.allCategoryLabel')}
        />
        {categories.map(({ id, name }) => (
          <Chip
            key={id}
            text={getCategoryName(name)}
            selected={selectedCategory === name}
            onSelect={() => {
              if (selectedCategory !== name)
                trackPostHogEvent('newsletter_category_selected', {
                  category_index: Number(id),
                });
              setSelectedCategory(name);
            }}
            aria-label={t('recommend.trendy.categoryFilterLabel', {
              name: getCategoryName(name),
            })}
          />
        ))}
      </TagContainer>
      <TrendyGrid
        device={device}
        aria-live="polite"
        aria-label={t('recommend.trendy.listLabel', {
          category:
            selectedCategory === ALL_NEWSLETTERS
              ? t('recommend.trendy.all')
              : getCategoryName(selectedCategory),
        })}
        hasContent={!!(filteredNewsletters && filteredNewsletters.length > 0)}
      >
        {isLoading ? (
          Array.from({
            length:
              device === 'mobile'
                ? NEWSLETTER_COUNT.mobile
                : NEWSLETTER_COUNT.nonMobile,
          }).map((_, index) => (
            <ImageInfoCardSkeleton key={`skeleton-card-${index}`} />
          ))
        ) : (
          <NewsletterList
            listId={listId}
            key={selectedCategory}
            newsletters={filteredNewsletters ?? []}
            handleCardClick={handleCardClick}
          />
        )}
      </TrendyGrid>
    </Container>
  );
};

export default TrendySection;

const Container = styled.section`
  width: 100%;
  padding: 24px;
  border: 1px solid ${({ theme }) => theme.colors.stroke};
  border-radius: 20px;
  box-shadow:
    0 10px 15px -3px rgb(0 0 0 / 10%),
    0 4px 6px -4px rgb(0 0 0 / 10%);

  background: ${({ theme }) => theme.colors.white};

  backdrop-filter: blur(10px);
`;

const SectionHeader = styled.div`
  position: relative;
  margin-bottom: 16px;

  display: flex;
  gap: 8px;
  align-items: center;
  justify-content: space-between;
`;

const HeaderLeft = styled.div`
  display: flex;
  gap: 8px;
  align-items: center;
`;

const SectionIconBox = styled.span`
  width: 28px;
  height: 28px;
  border-radius: 12px;

  display: flex;
  align-items: center;
  justify-content: center;

  background: ${({ theme }) => theme.colors.primaryBomBom};
  font: ${({ theme }) => theme.fonts.t6Regular};
`;

const SectionTitle = styled.h2`
  margin: 0;

  color: ${({ theme }) => theme.colors.black};
  font: ${({ theme }) => theme.fonts.t7Bold};
`;

const SearchIconButton = styled.button`
  width: 32px;
  height: 32px;
  padding: 0;
  border: none;
  border-radius: 8px;

  display: flex;
  align-items: center;
  justify-content: center;

  background: transparent;
  color: ${({ theme }) => theme.colors.textSecondary};

  cursor: pointer;
  transition: all 0.2s ease-in-out;

  &:hover {
    background: ${({ theme }) => theme.colors.dividers};
    color: ${({ theme }) => theme.colors.textPrimary};
  }

  &:active {
    transform: scale(0.95);
  }
`;

const ExpandableSearchContainer = styled.div<{ isExpanded: boolean }>`
  position: absolute;
  top: 0;
  right: 0;
  left: 0;
  z-index: ${({ theme }) => theme.zIndex.elevated};

  display: flex;
  gap: 8px;
  align-items: center;

  background: ${({ theme }) => theme.colors.white};

  opacity: ${({ isExpanded }) => (isExpanded ? 1 : 0)};
  pointer-events: ${({ isExpanded }) => (isExpanded ? 'auto' : 'none')};

  transform: translateX(${({ isExpanded }) => (isExpanded ? '0' : '20px')});

  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
`;

const CloseButton = styled.button`
  width: 32px;
  height: 32px;
  padding: 0;
  border: none;
  border-radius: 8px;

  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;

  background: ${({ theme }) => theme.colors.dividers};
  color: ${({ theme }) => theme.colors.textPrimary};

  cursor: pointer;
  transition: all 0.2s ease-in-out;

  &:hover {
    background: ${({ theme }) => theme.colors.stroke};
  }

  &:active {
    transform: scale(0.95);
  }
`;

const TagContainer = styled.div`
  margin-bottom: 16px;

  display: flex;
  gap: 8px;
  flex-wrap: wrap;
`;

const TrendyGrid = styled.div<{ device: Device; hasContent: boolean }>`
  height: ${({ device }) => (device === 'mobile' ? '400px' : '600px')};

  display: grid;
  gap: 12px;
  align-content: ${({ hasContent }) => (hasContent ? 'start' : 'center')};

  grid-auto-rows: min-content;

  grid-template-columns: ${({ device, hasContent }) =>
    device === 'mobile' || !hasContent ? '1fr' : 'repeat(2, 1fr)'};
  overflow-y: auto;

  &::-webkit-scrollbar {
    width: 8px;
  }

  &::-webkit-scrollbar-track {
    border-radius: 4px;
    background: ${({ theme }) => theme.colors.dividers};
  }

  &::-webkit-scrollbar-thumb {
    border-radius: 4px;
    background: ${({ theme }) => theme.colors.stroke};

    &:hover {
      background: ${({ theme }) => theme.colors.textTertiary};
    }
  }
`;

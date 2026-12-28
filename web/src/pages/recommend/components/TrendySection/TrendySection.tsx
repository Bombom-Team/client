import { useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useQuery } from '@tanstack/react-query';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import NewsletterList from './NewsletterList';
import { getPublicationCountries } from './publicationCountries';
import PublicationCountryFilter from './PublicationCountryFilter';
import { queries } from '@/apis/queries';
import Chip from '@/components/Chip/Chip';
import ImageInfoCardSkeleton from '@/components/ImageInfoCard/ImageInfoCardSkeleton';
import SearchInput from '@/components/SearchInput/SearchInput';
import { NEWSLETTER_COUNT } from '@/constants/newsletter';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { useSessionStorageState } from '@/hooks/useSessionStorageState';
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

const TrendySection = () => {
  const { t } = useTranslation();
  const device = useDevice();
  const isMobile = device !== 'pc';
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(
    null,
  );
  const [selectedCountry, setSelectedCountry] = useSessionStorageState<
    string | null
  >('trendy-publication-country');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isSearchExpanded, setIsSearchExpanded] = useState<boolean>(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const language = useLocale();
  const { data, isLoading } = useQuery(queries.newsletters({ language }));

  const { categories: allCategories = [], newsletters: allNewsletters = [] } =
    data ?? {};
  const countries = useMemo(
    () => getPublicationCountries(allNewsletters),
    [allNewsletters],
  );
  const hasCountryFilter = countries.length > 1;
  const publicationCountry =
    hasCountryFilter && selectedCountry && countries.includes(selectedCountry)
      ? selectedCountry
      : undefined;
  useEffect(() => {
    if (data && selectedCountry && !countries.includes(selectedCountry)) {
      setSelectedCountry(null);
    }
  }, [data, selectedCountry, countries, setSelectedCountry]);

  const { newsletters, categories } = useMemo(() => {
    if (!publicationCountry)
      return { newsletters: allNewsletters, categories: allCategories };
    const matches = allNewsletters.filter(
      (item) => item.publicationCountry === publicationCountry,
    );
    const categoryIds = new Set(matches.map((item) => item.categoryId));
    return {
      newsletters: matches,
      categories: allCategories.filter(({ id }) => categoryIds.has(id)),
    };
  }, [allNewsletters, allCategories, publicationCountry]);
  const selectedCategory = categories.find(
    ({ id }) => id === selectedCategoryId,
  );
  const normalizedSearch = searchQuery.toLowerCase();
  const filteredNewsletters = newsletters.filter(
    (newsletter) =>
      (!selectedCategory || newsletter.categoryId === selectedCategory.id) &&
      newsletter.name.toLowerCase().includes(normalizedSearch),
  );

  const settled = useDebouncedValue(searchQuery, 500);
  const listId = useListId([
    selectedCategory?.id,
    searchQuery,
    publicationCountry,
  ]);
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
      isMobile={isMobile}
      ref={observeExposure('recommend_section_viewed', { section: 'trending' })}
    >
      <SectionHeader>
        <HeaderLeft>
          <SectionIconBox>
            <TrendingUpIcon width={16} height={16} />
          </SectionIconBox>
          <SectionTitle>{t('recommend.trendy.title')}</SectionTitle>
        </HeaderLeft>
        {hasCountryFilter && (
          <PublicationCountryFilter
            countries={countries}
            value={publicationCountry}
            onChange={(country) => {
              if (country !== publicationCountry) setSelectedCategoryId(null);
              setSelectedCountry(country ?? null);
            }}
          />
        )}
        <SearchIconButton
          onClick={() => {
            trackPostHogEvent('newsletter_search_opened', {});
            setIsSearchExpanded(true);
          }}
          aria-label={t('recommend.trendy.openSearch')}
        >
          <ReadingGlassesIcon width={20} height={20} />
        </SearchIconButton>
        <ExpandableSearchContainer
          inert={!isSearchExpanded}
          isExpanded={isSearchExpanded}
        >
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
      <TagContainer isMobile={isMobile}>
        <Chip
          key="all"
          text={t('recommend.trendy.all')}
          selected={!selectedCategory}
          aria-pressed={!selectedCategory}
          onSelect={() => {
            if (selectedCategory)
              trackPostHogEvent('newsletter_category_selected', {
                is_all: true,
              });
            setSelectedCategoryId(null);
          }}
          aria-label={t('recommend.trendy.allCategoryLabel')}
        />
        {categories.map(({ id, name }) => (
          <Chip
            key={id}
            text={name}
            selected={selectedCategoryId === id}
            aria-pressed={selectedCategoryId === id}
            onSelect={() => {
              if (selectedCategoryId !== id)
                trackPostHogEvent('newsletter_category_selected', {
                  category_index: id,
                });
              setSelectedCategoryId(id);
            }}
            aria-label={t('recommend.trendy.categoryFilterLabel', {
              name,
            })}
          />
        ))}
      </TagContainer>
      <TrendyGrid
        device={device}
        aria-live="polite"
        aria-label={t('recommend.trendy.listLabel', {
          category: selectedCategory?.name ?? t('recommend.trendy.all'),
        })}
        hasContent={filteredNewsletters.length > 0}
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
            key={listId}
            showCountry={hasCountryFilter && !publicationCountry}
            onReset={
              publicationCountry
                ? () => {
                    setSelectedCountry(null);
                    setSelectedCategoryId(null);
                    setSearchQuery('');
                    setIsSearchExpanded(false);
                  }
                : undefined
            }
            newsletters={filteredNewsletters}
            handleCardClick={handleCardClick}
          />
        )}
      </TrendyGrid>
    </Container>
  );
};

export default TrendySection;

const Container = styled.section<{ isMobile: boolean }>`
  width: 100%;
  padding: ${({ isMobile }) => (isMobile ? '16px' : '24px')};
  border: 1px solid ${({ theme }) => theme.colors.stroke};
  border-radius: 20px;
  box-shadow:
    0 10px 15px -3px rgb(0 0 0 / 10%),
    0 4px 6px -4px rgb(0 0 0 / 10%);

  background: ${({ theme }) => theme.colors.white};

  backdrop-filter: blur(10px);

  @media (width <= 350px) {
    padding-inline: 8px;
  }
`;

const SectionHeader = styled.div`
  position: relative;
  z-index: ${({ theme }) => theme.zIndex.elevated};
  margin-bottom: 16px;

  display: flex;
  gap: 8px;
  align-items: center;
  justify-content: space-between;

  container-type: inline-size;

  @media (width <= 365px) {
    gap: 4px;
  }
`;

const HeaderLeft = styled.div`
  display: flex;
  gap: 6px;
  align-items: center;
`;

const SectionIconBox = styled.span`
  width: 28px;
  height: 28px;
  border-radius: 12px;

  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;

  background: ${({ theme }) => theme.colors.primaryBomBom};
  font: ${({ theme }) => theme.fonts.t6Regular};

  @container (max-width: 375px) {
    width: 24px;
    height: 24px;
    border-radius: 10px;
  }
`;

const SectionTitle = styled.h2`
  margin: 0;

  color: ${({ theme }) => theme.colors.black};
  font: ${({ theme }) => theme.fonts.t7Bold};

  word-break: keep-all;

  @container (max-width: 400px) {
    font: ${({ theme }) => theme.fonts.t5Bold};
  }

  @container (max-width: 375px) {
    &:lang(en) {
      max-width: 6em;
    }
  }
`;

const SearchIconButton = styled.button`
  width: 32px;
  height: 32px;
  padding: 0;
  border: none;
  border-radius: 8px;

  display: flex;
  flex-shrink: 0;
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
  z-index: ${({ theme }) => theme.zIndex.elevated};

  display: flex;
  gap: 8px;
  align-items: center;

  background: ${({ theme }) => theme.colors.white};

  inset: 0;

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

const TagContainer = styled.div<{ isMobile: boolean }>`
  margin-bottom: 16px;

  display: flex;
  gap: 8px;
  flex-wrap: ${({ isMobile }) => (isMobile ? 'nowrap' : 'wrap')};

  overflow-x: ${({ isMobile }) => (isMobile ? 'auto' : 'visible')};
  scrollbar-width: none;

  &::-webkit-scrollbar {
    display: none;
  }

  & > button {
    flex-shrink: 0;
    white-space: nowrap;
  }
`;

const TrendyGrid = styled.div<{ device: Device; hasContent: boolean }>`
  height: ${({ device }) => (device === 'mobile' ? 'auto' : '600px')};
  min-height: 400px;

  display: grid;
  gap: 12px;
  align-content: ${({ hasContent }) => (hasContent ? 'start' : 'center')};

  grid-auto-rows: min-content;

  grid-template-columns: ${({ device, hasContent }) =>
    device === 'mobile' || !hasContent ? '1fr' : 'repeat(2, 1fr)'};
  overflow-y: ${({ device }) => (device === 'mobile' ? 'visible' : 'auto')};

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

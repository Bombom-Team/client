import styled from '@emotion/styled';
import { Check, Layers } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import ImageWithFallback from '@/components/ImageWithFallback/ImageWithFallback';
import SearchInput from '@/components/SearchInput/SearchInput';
import type { NewsletterFilters } from '@/types/articles';

const IMAGE_SIZE = 32;

interface NewsletterFilterSheetProps {
  titleId: string;
  filters: NewsletterFilters;
  selectedNewsletterId: number | null;
  onSelect: (newsletterId: number | null) => void;
}

const NewsletterFilterSheet = ({
  titleId,
  filters,
  selectedNewsletterId,
  onSelect,
}: NewsletterFilterSheetProps) => {
  const { t } = useTranslation();
  const [nameQuery, setNameQuery] = useState('');
  const normalizedQuery = nameQuery.trim().toLowerCase();
  const matchedNewsletters = filters.newsletters.filter(
    ({ name, articleCount }) =>
      articleCount !== 0 && name.toLowerCase().includes(normalizedQuery),
  );
  const isAllSelected = selectedNewsletterId === null;

  return (
    <Container>
      <Title id={titleId}>{t('storage.filter.title')}</Title>
      <SearchInput
        placeholder={t('storage.filter.searchPlaceholder')}
        aria-label={t('storage.filter.searchPlaceholder')}
        value={nameQuery}
        onChange={(e) => setNameQuery(e.target.value)}
      />
      <NewsletterList>
        {!normalizedQuery && (
          <li>
            <NewsletterButton
              type="button"
              aria-pressed={isAllSelected}
              isSelected={isAllSelected}
              onClick={() => onSelect(null)}
            >
              <AllIconWrapper>
                <Layers size={16} aria-hidden />
              </AllIconWrapper>
              <Name>{t('storage.filter.all')}</Name>
              <Count>{filters.totalCount.toLocaleString()}</Count>
              <CheckMark aria-hidden isVisible={isAllSelected} />
            </NewsletterButton>
          </li>
        )}
        {matchedNewsletters.map(({ id, name, imageUrl, articleCount }) => {
          const isSelected = id === selectedNewsletterId;

          return (
            <li key={id}>
              <NewsletterButton
                type="button"
                aria-pressed={isSelected}
                isSelected={isSelected}
                onClick={() => onSelect(id)}
              >
                <NewsletterImage
                  src={imageUrl ?? ''}
                  alt=""
                  width={IMAGE_SIZE}
                  height={IMAGE_SIZE}
                />
                <Name>{name}</Name>
                <Count>{articleCount.toLocaleString()}</Count>
                <CheckMark aria-hidden isVisible={isSelected} />
              </NewsletterButton>
            </li>
          );
        })}
      </NewsletterList>
      {normalizedQuery && matchedNewsletters.length === 0 && (
        <EmptyMessage>{t('storage.search.emptyTitle')}</EmptyMessage>
      )}
    </Container>
  );
};

export default NewsletterFilterSheet;

/*
 * 검색 결과 수에 따라 시트 높이가 줄면 검색창이 키보드 뒤로 내려가므로 높이를 고정한다.
 * 48px은 Modal의 bottom 위아래 여백이다. 목록만 스크롤되고 제목과 검색창은 남는다.
 */
const Container = styled.div`
  width: 100%;
  height: calc(80vh - 48px);
  padding: 0 4px;

  display: flex;
  gap: 16px;
  flex-direction: column;
`;

const Title = styled.h2`
  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t7Bold};
`;

const NewsletterList = styled.ul`
  min-height: 0;
  padding-bottom: ${({ theme }) => theme.safeArea.bottom};

  overflow-y: auto;

  li:not(:last-of-type) {
    border-bottom: 1px solid ${({ theme }) => theme.colors.dividers};
  }
`;

const NewsletterButton = styled.button<{ isSelected: boolean }>`
  width: 100%;
  padding: 12px 0;

  display: flex;
  gap: 12px;
  align-items: center;

  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme, isSelected }) =>
    isSelected ? theme.fonts.t6Bold : theme.fonts.t6Regular};
  text-align: start;
`;

const AllIconWrapper = styled.span`
  width: ${IMAGE_SIZE}px;
  height: ${IMAGE_SIZE}px;
  border: 1px solid ${({ theme }) => theme.colors.stroke};
  border-radius: 50%;

  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;

  color: ${({ theme }) => theme.colors.primaryBomBom};
`;

const NewsletterImage = styled(ImageWithFallback)`
  width: ${IMAGE_SIZE}px;
  height: ${IMAGE_SIZE}px;
  border: 1px solid ${({ theme }) => theme.colors.dividers};
  border-radius: 50%;

  flex-shrink: 0;

  object-fit: cover;
`;

const Name = styled.span`
  overflow: hidden;
  min-width: 0;

  flex: 1;

  white-space: nowrap;

  text-overflow: ellipsis;
`;

const Count = styled.span`
  color: ${({ theme }) => theme.colors.textTertiary};
  font: ${({ theme }) => theme.fonts.t5Regular};
`;

// 선택되지 않은 줄도 같은 폭을 차지해야 글 수가 세로로 맞는다
const CheckMark = styled(Check, {
  shouldForwardProp: (prop) => prop !== 'isVisible',
})<{ isVisible: boolean }>`
  visibility: ${({ isVisible }) => (isVisible ? 'visible' : 'hidden')};
  width: 20px;
  height: 20px;

  flex-shrink: 0;

  color: ${({ theme }) => theme.colors.primaryBomBom};
`;

const EmptyMessage = styled.p`
  padding: 24px 0;

  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t5Regular};
  text-align: center;
`;

import { theme } from '@bombom/shared/theme';
import { ChevronIcon } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useTranslation } from 'react-i18next';
import { ELLIPSIS } from './Pagination.constants';
import {
  getPageNumbers,
  canGoToPreviousPage,
  canGoToNextPage,
  shouldShowPagination,
} from './Pagination.utils';
import { trackPostHogEvent } from '@/libs/posthog/posthog';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

const Pagination = ({
  currentPage,
  totalPages,
  onPageChange: changePage,
}: PaginationProps) => {
  const { t } = useTranslation();
  const pageNumbers = getPageNumbers(currentPage, totalPages);

  const onPageChange = (page: number) => {
    if (page !== currentPage)
      trackPostHogEvent('list_page_changed', { page, trigger: 'manual' });
    changePage(page);
  };

  const handlePrevPage = () => {
    if (canGoToPreviousPage(currentPage)) {
      onPageChange(currentPage - 1);
    }
  };

  const handleNextPage = () => {
    if (canGoToNextPage(currentPage, totalPages)) {
      onPageChange(currentPage + 1);
    }
  };

  if (!shouldShowPagination(totalPages)) return null;

  return (
    <Container>
      <NavigationButton
        onClick={handlePrevPage}
        disabled={!canGoToPreviousPage(currentPage)}
        aria-label={t('components.pagination.prev')}
      >
        <ChevronIcon direction="left" width={16} color={theme.colors.black} />
      </NavigationButton>

      <PageNumberButtonWrapper>
        {pageNumbers.map((page, index) =>
          page === ELLIPSIS ? (
            <EllipsisText key={index}>{ELLIPSIS}</EllipsisText>
          ) : (
            <PageNumberButton
              key={index}
              isCurrent={page === currentPage}
              onClick={() => onPageChange(page as number)}
            >
              {page}
            </PageNumberButton>
          ),
        )}
      </PageNumberButtonWrapper>

      <NavigationButton
        onClick={handleNextPage}
        disabled={!canGoToNextPage(currentPage, totalPages)}
        aria-label={t('components.pagination.next')}
      >
        <ChevronIcon direction="right" width={16} color={theme.colors.black} />
      </NavigationButton>
    </Container>
  );
};

export default Pagination;

const Container = styled.div`
  width: 100%;
  margin-top: 32px;

  display: flex;
  gap: 8px;
  align-items: center;
  justify-content: center;
`;

const NavigationButton = styled.button`
  width: 40px;
  height: 40px;
  border: 1px solid ${({ theme }) => theme.colors.stroke};
  border-radius: 8px;

  display: flex;
  align-items: center;
  justify-content: center;

  background-color: ${({ theme }) => theme.colors.white};

  cursor: pointer;
  transition: all 0.2s ease;

  &:disabled {
    cursor: not-allowed;
    opacity: 0.5;
  }

  &:hover:not(:disabled) {
    background-color: ${({ theme }) => theme.colors.disabledBackground};
  }

  svg {
    width: 16px;
    height: 16px;

    color: ${({ theme }) => theme.colors.textPrimary};
  }
`;

const PageNumberButtonWrapper = styled.div`
  display: flex;
  gap: 4px;
  align-items: center;
`;

const PageNumberButton = styled.button<{
  isCurrent: boolean;
}>`
  height: 40px;
  min-width: 40px;
  padding: 0 12px;
  border: 1px solid
    ${({ theme, isCurrent }) =>
      isCurrent ? theme.colors.primaryBomBom : theme.colors.stroke};
  border-radius: 8px;

  display: flex;
  align-items: center;
  justify-content: center;

  background-color: ${({ theme, isCurrent }) =>
    isCurrent ? theme.colors.primaryBomBom : theme.colors.white};
  color: ${({ theme, isCurrent }) =>
    isCurrent ? theme.colors.white : theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t5Regular};

  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    background-color: ${({ theme, isCurrent }) =>
      isCurrent ? theme.colors.primaryBomBom : theme.colors.disabledBackground};
  }
`;

const EllipsisText = styled.span`
  height: 40px;
  min-width: 40px;
  padding: 0 12px;

  display: flex;
  align-items: center;
  justify-content: center;

  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t5Regular};
`;

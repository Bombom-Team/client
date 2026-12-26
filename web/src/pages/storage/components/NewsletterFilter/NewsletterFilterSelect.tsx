import { theme } from '@bombom/shared/theme';
import { ChevronIcon, Modal, useModal } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useQuery } from '@tanstack/react-query';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';
import NewsletterFilterSheet from './NewsletterFilterSheet';
import { queries } from '@/apis/queries';
import { useSearchParamState } from '@/hooks/useSearchParamState';
import { trackPostHogEvent } from '@/libs/posthog/posthog';
import type { NewsletterFilters } from '@/types/articles';

interface NewsletterFilterSelectProps {
  filters: NewsletterFilters;
}

const NewsletterFilterSelect = ({ filters }: NewsletterFilterSelectProps) => {
  const { t } = useTranslation();
  const { modalRef, isOpen, openModal, closeModal } = useModal();
  const [selectedNewsletterId, setSelectedNewsletterId] = useSearchParamState<
    number | null
  >('newsletterId', { defaultValue: null });
  // filters는 검색 결과에 있는 뉴스레터만 담으므로, 선택한 이름은 검색과 무관한 전체 통계에서 찾는다
  const { data: allFilters } = useQuery(
    queries.articlesStatisticsNewsletters({}),
  );
  const selectedName = allFilters?.newsletters.find(
    ({ id }) => id === selectedNewsletterId,
  )?.name;
  const label =
    selectedNewsletterId === null
      ? t('storage.filter.allNewsletters')
      : (selectedName ?? t('storage.filter.title'));

  const handleSelect = (newsletterId: number | null) => {
    closeModal();
    if (newsletterId === selectedNewsletterId) return;
    trackPostHogEvent('storage_filter_changed', {
      newsletter_id: newsletterId ?? undefined,
      is_all: newsletterId === null,
    });
    setSelectedNewsletterId(newsletterId);
  };

  return (
    <>
      <FilterButton type="button" aria-haspopup="dialog" onClick={openModal}>
        <Label>{label}</Label>
        <ChevronIcon direction="down" width={16} color={theme.colors.black} />
      </FilterButton>
      {/* body에 붙은 바로 가기 플로팅 버튼과 z-index가 같아, 시트도 body에 나중에 붙여 버튼을 덮는다 */}
      {createPortal(
        <Modal
          modalRef={modalRef}
          isOpen={isOpen}
          closeModal={closeModal}
          position="bottom"
          trackingName="newsletter_filter"
        >
          <NewsletterFilterSheet
            filters={filters}
            selectedNewsletterId={selectedNewsletterId}
            onSelect={handleSelect}
          />
        </Modal>,
        document.body,
      )}
    </>
  );
};

export default NewsletterFilterSelect;

// 옆에 나란히 놓이는 shared Select의 토글과 같은 모양으로 맞춘다
const FilterButton = styled.button`
  width: 100%;
  min-width: 0;
  padding: 8px 12px;
  border: 1px solid ${({ theme }) => theme.colors.stroke};
  border-radius: 6px;

  display: flex;
  gap: 10px;
  align-items: center;

  background-color: ${({ theme }) => theme.colors.white};
  color: ${({ theme }) => theme.colors.textPrimary};

  box-sizing: border-box;

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.primaryLight};
    outline-offset: 2px;
  }
`;

const Label = styled.span`
  overflow: hidden;

  flex: 1;

  font: ${({ theme }) => theme.fonts.t5Regular};
  text-align: start;
  white-space: nowrap;

  text-overflow: ellipsis;
`;

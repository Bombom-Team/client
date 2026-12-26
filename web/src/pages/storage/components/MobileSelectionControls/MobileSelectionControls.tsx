import { Checkbox, useModal } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import ArticleDeleteModal from '../ArticleDeleteModal/ArticleDeleteModal';
import { trackPostHogEvent } from '@/libs/posthog/posthog';

const SELECT_ALL_ROW_HEIGHT = 44;
// 페이지 본문 위쪽 여백(12px)만큼은 이미 비어 있다
const SELECT_ALL_ROW_SPACE = SELECT_ALL_ROW_HEIGHT - 12;

interface MobileSelectionControlsProps {
  newsletterName?: string;
  keyword?: string;
  unreadOnly: boolean;
  checkedCount: number;
  totalCount: number;
  isAllSelected: boolean;
  isSelectingAll: boolean;
  hasBookmarkedArticles: boolean;
  onToggleSelectAll: () => void;
  onDeleteSelected: () => void;
  onClose: () => void;
}

// 글을 고르는 동안 메인 헤더와 하단 탭을 덮는 상단·하단 바
const MobileSelectionControls = ({
  newsletterName,
  keyword,
  unreadOnly,
  checkedCount,
  totalCount,
  isAllSelected,
  isSelectingAll,
  hasBookmarkedArticles,
  onToggleSelectAll,
  onDeleteSelected,
  onClose,
}: MobileSelectionControlsProps) => {
  const { t } = useTranslation();
  const { modalRef, isOpen, openModal, closeModal } = useModal();
  const hasSelection = checkedCount > 0;
  const hasFilter = Boolean(newsletterName || keyword || unreadOnly);

  const handleDeleteClick = () => {
    trackPostHogEvent('article_delete_started', {
      count: checkedCount,
      is_all: isAllSelected,
    });
    openModal();
  };

  return (
    <Container>
      <TopBar>
        <TitleRow>
          <CloseButton
            type="button"
            aria-label={t('storage.selection.close')}
            onClick={onClose}
          >
            <X size={24} aria-hidden />
          </CloseButton>
          <Title aria-live="polite">
            {hasSelection
              ? t('storage.controls.selectedCount', {
                  count: checkedCount,
                })
              : t('storage.selection.title')}
          </Title>
        </TitleRow>
        <SelectAllRow>
          <Checkbox
            id="all"
            variant="outlined"
            checked={isAllSelected}
            onChange={onToggleSelectAll}
          >
            <SelectAllLabel>
              {hasFilter && (
                <AppliedFilters>
                  {newsletterName && <FilterName>{newsletterName}</FilterName>}
                  {keyword && (
                    <FilterName>
                      {t('storage.selection.searchFilter', { keyword })}
                    </FilterName>
                  )}
                  {unreadOnly && (
                    <span>{t('storage.controls.unreadOnly')}</span>
                  )}
                </AppliedFilters>
              )}
              <span>{t('storage.selection.selectAll')}</span>
              <SelectAllCount>
                {checkedCount.toLocaleString()}/{totalCount.toLocaleString()}
              </SelectAllCount>
            </SelectAllLabel>
          </Checkbox>
        </SelectAllRow>
      </TopBar>
      <BottomBar>
        <DeleteButton
          type="button"
          disabled={!hasSelection || isSelectingAll}
          onClick={handleDeleteClick}
        >
          {hasSelection
            ? t('storage.selection.deleteCount', { count: checkedCount })
            : t('storage.selection.delete')}
        </DeleteButton>
      </BottomBar>
      <ArticleDeleteModal
        modalRef={modalRef}
        isOpen={isOpen}
        closeModal={closeModal}
        onDelete={onDeleteSelected}
        hasBookmarkedArticles={hasBookmarkedArticles}
      />
    </Container>
  );
};

export default MobileSelectionControls;

const Container = styled.div`
  height: ${SELECT_ALL_ROW_SPACE}px;
`;

const TopBar = styled.div`
  position: fixed;
  top: 0;
  right: 0;
  left: 0;
  z-index: ${({ theme }) => theme.zIndex.floating};
  padding-top: ${({ theme }) => theme.safeArea.top};

  background-color: ${({ theme }) => theme.colors.white};
`;

const TitleRow = styled.div`
  height: ${({ theme }) => theme.heights.headerMobile};
  padding: 0 12px;

  display: flex;
  gap: 8px;
  align-items: center;
`;

const CloseButton = styled.button`
  padding: 4px;

  display: flex;
  align-items: center;

  color: ${({ theme }) => theme.colors.textPrimary};

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.primaryBomBom};
    outline-offset: 2px;
  }
`;

const Title = styled.h1`
  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t7Bold};
`;

const SelectAllRow = styled.div`
  height: ${SELECT_ALL_ROW_HEIGHT}px;
  padding: 0 12px;

  display: flex;
  align-items: center;

  background-color: ${({ theme }) => theme.colors.backgroundHover};

  /* 필터 이름이 길면 줄어들 수 있게 체크박스 라벨의 최소 너비를 푼다 */
  & > div,
  label {
    min-width: 0;
  }
`;

const SelectAllLabel = styled.span`
  min-width: 0;

  display: flex;
  gap: 4px;
  align-items: center;

  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t5Regular};

  /* 전역 스타일이 span마다 줄바꿈을 지정해 상속되지 않는다 */
  & span {
    white-space: nowrap;
  }
`;

const AppliedFilters = styled.span`
  min-width: 0;

  display: flex;
  align-items: center;

  color: ${({ theme }) => theme.colors.primaryBomBom};

  & > span {
    flex-shrink: 0;
  }

  & > span + span::before {
    margin: 0 4px;
    content: '·';
  }

  &::after {
    width: 1px;
    height: 12px;
    margin: 0 4px 0 8px;

    flex-shrink: 0;

    background-color: ${({ theme }) => theme.colors.stroke};

    content: '';
  }
`;

const FilterName = styled.span`
  && {
    overflow: hidden;

    flex-shrink: 1;

    text-overflow: ellipsis;
  }
`;

const SelectAllCount = styled.span`
  color: ${({ theme }) => theme.colors.textTertiary};
`;

const BottomBar = styled.div`
  position: fixed;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: ${({ theme }) => theme.zIndex.floating};
  padding: 8px 12px calc(${({ theme }) => theme.safeArea.bottom} + 8px);
  border-top: 1px solid ${({ theme }) => theme.colors.dividers};

  background-color: ${({ theme }) => theme.colors.white};
`;

const DeleteButton = styled.button`
  width: 100%;
  min-height: 48px;
  border-radius: 12px;

  background-color: ${({ theme }) => theme.colors.textPrimary};
  color: ${({ theme }) => theme.colors.white};
  font: ${({ theme }) => theme.fonts.t6Bold};

  &:disabled {
    background-color: ${({ theme }) => theme.colors.disabledBackground};
    color: ${({ theme }) => theme.colors.disabledText};

    cursor: not-allowed;
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.primaryBomBom};
    outline-offset: 2px;
  }
`;

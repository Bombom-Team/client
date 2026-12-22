import { useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useTranslation } from 'react-i18next';
import { NOTICE_CATEGORY_COLORS } from '../constants/notice';
import { isNoticeCategory } from '../utils/noticeCategory';
import type { AppTheme } from '@bombom/shared/theme';

interface NoticeCategoryLabelProps {
  categoryName: string;
}

const NoticeCategoryLabel = ({ categoryName }: NoticeCategoryLabelProps) => {
  const { t } = useTranslation();
  const device = useDevice();
  const isMobile = device !== 'pc';
  const colorKey = isNoticeCategory(categoryName)
    ? NOTICE_CATEGORY_COLORS[categoryName]
    : 'textSecondary';

  return (
    <Container isMobile={isMobile} colorKey={colorKey}>
      {isNoticeCategory(categoryName)
        ? t(`notice.categories.${categoryName}`)
        : categoryName}
    </Container>
  );
};

export default NoticeCategoryLabel;

// 목록 grid에서는 칸 너비만큼 늘어나 모든 행의 태그 폭이 같아진다
const Container = styled.span<{
  isMobile: boolean;
  colorKey: keyof AppTheme['colors'];
}>`
  min-width: 56px;
  padding: 4px 12px;
  border: 1px solid ${({ theme, colorKey }) => theme.colors[colorKey]};
  border-radius: 16px;
  box-sizing: border-box;

  display: inline-flex;
  align-items: center;
  justify-content: center;

  background-color: ${({ theme }) => theme.colors.white};
  color: ${({ theme, colorKey }) => theme.colors[colorKey]};
  font: ${({ theme, isMobile }) =>
    isMobile ? theme.fonts.t3Bold : theme.fonts.t4Bold};
  white-space: nowrap;
`;

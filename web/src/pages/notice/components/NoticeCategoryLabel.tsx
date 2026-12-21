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

const Container = styled.span<{
  isMobile: boolean;
  colorKey: keyof AppTheme['colors'];
}>`
  color: ${({ theme, colorKey }) => theme.colors[colorKey]};
  font: ${({ theme, isMobile }) =>
    isMobile ? theme.fonts.t4Bold : theme.fonts.t5Bold};
  white-space: nowrap;
`;

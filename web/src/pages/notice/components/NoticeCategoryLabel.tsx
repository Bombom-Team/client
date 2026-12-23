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

// 가장 긴 '업데이트'(한글 4자 + 좌우 padding·border) 폭으로 모든 태그 폭을 맞춘다.
// 앱의 글자 크기 설정을 따라 커지도록 em으로 잡는다
const Container = styled.span<{
  isMobile: boolean;
  colorKey: keyof AppTheme['colors'];
}>`
  min-width: calc(4em + 26px);
  padding: 4px 12px;
  border: 1px solid ${({ theme }) => theme.colors.stroke};
  border-radius: 16px;

  display: inline-flex;
  align-items: center;
  justify-content: center;

  background-color: ${({ theme }) => theme.colors.white};
  color: ${({ theme, colorKey }) => theme.colors[colorKey]};
  font: ${({ theme, isMobile }) =>
    isMobile ? theme.fonts.t3Regular : theme.fonts.t4Regular};
  white-space: nowrap;

  box-sizing: border-box;
`;

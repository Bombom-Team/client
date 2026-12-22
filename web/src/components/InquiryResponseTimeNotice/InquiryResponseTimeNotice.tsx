import { theme } from '@bombom/shared';
import styled from '@emotion/styled';
import { useTranslation } from 'react-i18next';
import { textIconSize } from '@/libs/webview/appFontScale';
import ClockIcon from '#/assets/svg/clock.svg';

const InquiryResponseTimeNotice = () => {
  const { t } = useTranslation();
  return (
    <Container>
      {/* clock.svg는 stroke 색이 하드코딩되어 있어 color 대신 stroke로 덮어쓴다 */}
      <ClockIcon stroke={theme.colors.textTertiary} />
      {t('components.inquiry.responseTime')}
    </Container>
  );
};

export default InquiryResponseTimeNotice;

const Container = styled.p`
  margin-top: 4px;

  display: flex;
  gap: 4px;
  align-items: center;
  justify-content: center;

  color: ${({ theme }) => theme.colors.textTertiary};
  font: ${({ theme }) => theme.fonts.t3Regular};

  svg {
    ${textIconSize(16)}
  }
`;

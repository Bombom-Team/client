import styled from '@emotion/styled';
import { useTranslation } from 'react-i18next';

const MyTag = () => {
  const { t } = useTranslation();

  return <Container>{t('ranking.me')}</Container>;
};

export default MyTag;

const Container = styled.span`
  padding: 0 4px;
  border-radius: 8px;

  flex-shrink: 0;

  background: ${({ theme }) => theme.colors.primaryBomBom};
  color: ${({ theme }) => theme.colors.white};
  font: ${({ theme }) => theme.fonts.t1Bold};
`;

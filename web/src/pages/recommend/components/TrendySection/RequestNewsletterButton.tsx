import { Button } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useNavigate } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

const RequestNewsletterButton = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const requestAddNewsletter = () => {
    navigate({ to: '/newsletter-requests' });
  };

  return (
    <Container onClick={requestAddNewsletter}>
      {t('recommend.trendy.requestTitle')}
    </Container>
  );
};

export default RequestNewsletterButton;

const Container = styled(Button)`
  padding: 12px 20px;
  border-radius: 12px;

  font: ${({ theme }) => theme.fonts.t5Bold};
`;

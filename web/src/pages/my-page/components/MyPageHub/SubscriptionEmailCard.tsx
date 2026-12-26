import { toast } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { Copy } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { MY_PAGE_ICON_STROKE_WIDTH } from '../../constants/icon';
import { copySubscriptionEmail } from '@/utils/copySubscriptionEmail';

interface SubscriptionEmailCardProps {
  email: string;
}

const SubscriptionEmailCard = ({ email }: SubscriptionEmailCardProps) => {
  const { t } = useTranslation();

  const handleCopyClick = async () => {
    await copySubscriptionEmail(email, 'profile');
    toast.success(t('header.profile.emailCopied'));
  };

  return (
    <Container>
      <EmailWrapper>
        <EmailLabel>{t('header.profile.emailTitle')}</EmailLabel>
        <Email>{email}</Email>
      </EmailWrapper>
      <CopyButton type="button" onClick={handleCopyClick}>
        <Copy size={16} strokeWidth={MY_PAGE_ICON_STROKE_WIDTH} aria-hidden />
        {t('my.hub.emailCopy')}
      </CopyButton>
    </Container>
  );
};

export default SubscriptionEmailCard;

const Container = styled.div`
  padding: 16px;
  border-radius: 12px;

  display: flex;
  gap: 12px;
  align-items: center;

  background-color: ${({ theme }) => theme.colors.backgroundHover};
`;

const EmailWrapper = styled.div`
  min-width: 0;

  display: flex;
  gap: 4px;
  flex: 1;
  flex-direction: column;
`;

const EmailLabel = styled.p`
  color: ${({ theme }) => theme.colors.textTertiary};
  font: ${({ theme }) => theme.fonts.t3Regular};
`;

const Email = styled.p`
  overflow: hidden;

  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t6SemiBold};
  white-space: nowrap;

  text-overflow: ellipsis;
`;

const CopyButton = styled.button`
  padding: 8px 0 8px 8px;

  display: flex;
  gap: 4px;
  flex-shrink: 0;
  align-items: center;

  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t5SemiBold};
`;

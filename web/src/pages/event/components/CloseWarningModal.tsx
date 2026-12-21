import { Button, Flex, Text } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useTranslation } from 'react-i18next';

interface CloseWarningModalProps {
  onDownload: () => Promise<void>;
  onClose: () => void;
}

const CloseWarningModal = ({ onDownload, onClose }: CloseWarningModalProps) => {
  const { t } = useTranslation();
  const handleDownloadAndClose = async () => {
    try {
      await onDownload();
    } finally {
      onClose();
    }
  };

  return (
    <Container>
      <Flex direction="column" gap={8} align="center">
        <Text font="t7Bold">{t('event.closeWarning.title')}</Text>
        <Description>
          {t('event.closeWarning.description')}
          <br />
          <Highlight>{t('event.closeWarning.recommend')}</Highlight>
        </Description>
      </Flex>
      <ButtonGroup direction="column" gap={8} align="center">
        <PrimaryButton onClick={handleDownloadAndClose}>
          {t('event.closeWarning.saveAndClose')}
        </PrimaryButton>
        <SecondaryButton variant="outlined" onClick={onClose}>
          {t('event.closeWarning.close')}
        </SecondaryButton>
      </ButtonGroup>
    </Container>
  );
};

export default CloseWarningModal;

const Container = styled.div`
  width: 100%;
  min-width: 264px;
  padding: 0 8px;

  display: flex;
  gap: 24px;
  flex-direction: column;
  align-items: center;
`;

const ButtonGroup = styled(Flex)`
  width: 100%;
`;

const Description = styled.p`
  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t6Regular};
  text-align: center;
`;

const Highlight = styled.strong`
  color: ${({ theme }) => theme.colors.red};
`;

const PrimaryButton = styled(Button)`
  width: 100%;
  max-width: 200px;

  font: ${({ theme }) => theme.fonts.t6SemiBold};
`;

const SecondaryButton = styled(Button)`
  width: 100%;
  max-width: 200px;

  font: ${({ theme }) => theme.fonts.t5Regular};
`;

import { Button, useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useTranslation } from 'react-i18next';
import CloseIcon from '#/assets/svg/close.svg';

interface AnnounceBarProps {
  announceText: string[];
  checked?: boolean;
  onChangeChecked?: (checked: boolean) => void;
  onClose: () => void;
  onClick?: React.MouseEventHandler<HTMLDivElement>;
}

const AnnounceBar = ({
  announceText,
  checked,
  onChangeChecked,
  onClose,
  onClick,
}: AnnounceBarProps) => {
  const { t } = useTranslation();
  const device = useDevice();
  const isPC = device === 'pc';
  const isMobile = device === 'mobile';
  return (
    <Container
      isPC={isPC}
      clickable={!!onClick}
      role="status"
      aria-live="polite"
      onClick={onClick}
    >
      <Content isPC={isPC}>
        <ContentWrapper isPC={isPC}>
          {announceText.map((text, index) => (
            <span key={index}>{text}</span>
          ))}
        </ContentWrapper>
        {!isMobile && (
          <CheckboxWrapper isPC={isPC}>
            <input
              type="checkbox"
              checked={checked}
              onClick={(e) => e.stopPropagation()}
              onChange={(e) => onChangeChecked?.(e.target.checked)}
            />
            <CheckboxText isPC={isPC}>
              {t('storage.announce.dontShowAgain')}
            </CheckboxText>
          </CheckboxWrapper>
        )}
        <CloseButton
          aria-label={t('storage.announce.close')}
          onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
            e.stopPropagation();
            onClose();
          }}
        >
          {' '}
          <CloseIcon
            width={isPC ? '24px' : '18px'}
            height={isPC ? '24px' : '18px'}
            fill="black"
          />
        </CloseButton>
      </Content>
    </Container>
  );
};

const Container = styled.div<{ isPC: boolean; clickable: boolean }>`
  width: 100%;
  margin-bottom: 8px;
  padding: ${({ isPC }) => (isPC ? '12px 16px' : '8px 12px')};
  border-radius: 12px;

  display: flex;
  gap: 4px;
  flex-direction: column;
  align-items: center;

  background-color: #fef3c6;

  cursor: ${({ clickable }) => (clickable ? 'pointer' : 'default')};
`;

const ContentWrapper = styled.div<{ isPC: boolean }>`
  padding: 4px 0;

  display: flex;
  gap: 4px;
  flex: 1;
  flex-direction: ${({ isPC }) => (isPC ? 'row' : 'column')};

  font: ${({ theme, isPC }) =>
    isPC ? theme.fonts.t6Regular : theme.fonts.t3Regular};
`;

const Content = styled.div<{ isPC: boolean }>`
  width: 100%;

  display: flex;
  flex-direction: row;
`;

const CheckboxWrapper = styled.div<{ isPC: boolean }>`
  display: flex;
  gap: 4px;
  flex-direction: row;
  align-items: center;
`;

const CloseButton = styled(Button)`
  min-width: 32px;
  min-height: 32px;
  padding: 6px;

  display: flex;
  align-items: center;
  justify-content: center;

  background: transparent;
`;

const CheckboxText = styled.div<{ isPC: boolean }>`
  font: ${({ theme, isPC }) =>
    isPC ? theme.fonts.t6Regular : theme.fonts.t3Regular};
  white-space: nowrap;
`;

export default AnnounceBar;

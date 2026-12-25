import { theme } from '@bombom/shared';
import { ChevronIcon, Text, sendMessageToRN } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useQueries } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import SettingList, { NOTIFICATION_SETTINGS } from './SettingList';
import useCategoryNotificationMutation from '../../hooks/useCategoryNotificationMutation';
import { queries } from '@/apis/queries';
import { useAuth } from '@/contexts/AuthContext';
import { observeExposure } from '@/libs/posthog/exposure';
import { useWebViewNotificationPermission } from '@/libs/webview/useWebViewNotificationPermission';
import type { Category } from '../../types/notification';
import InfoIcon from '#/assets/svg/info-circle.svg';

const NotificationSettingsSection = () => {
  const { t } = useTranslation();
  const { userProfile } = useAuth();
  const memberId = userProfile?.id ?? 0;
  const { hasPermission } = useWebViewNotificationPermission();

  const notificationsEnabled = useQueries({
    queries: NOTIFICATION_SETTINGS.map(({ category }) => ({
      ...queries.notificationSettings.category({ memberId, category }),
      enabled: !!hasPermission,
    })),
  });

  const { mutate: updateCategoryNotification } =
    useCategoryNotificationMutation({
      memberId,
    });

  const openSystemSettings = () => {
    sendMessageToRN({ type: 'SHOW_NOTIFICATION_PERMISSION_SETTING' });
  };

  const toggleNotification = (category: Category, currentEnabled: boolean) => {
    if (hasPermission) {
      updateCategoryNotification({
        category,
        enabled: !currentEnabled,
      });
    } else {
      openSystemSettings();
    }
  };

  return (
    <Container
      ref={observeExposure('my_page_section_viewed', {
        section: 'notifications',
      })}
    >
      <Title>{t('my.tabs.notification')}</Title>
      <ContentWrapper>
        {hasPermission === false && (
          <GoToDeviceSettingSection onClick={openSystemSettings}>
            <InfoText>
              <InfoIcon width={24} height={24} />
              {t('my.notification.permissionRequired')}
            </InfoText>

            <SubInfoText>
              {t('my.notification.openSettings')}
              <ChevronIcon
                direction="right"
                width={20}
                height={20}
                fill={theme.colors.black}
              />
            </SubInfoText>
          </GoToDeviceSettingSection>
        )}

        <SettingSection>
          <SectionHeader>
            <Text font="t5Regular" color="textSecondary">
              {t('my.notification.accountLinked')}
            </Text>
          </SectionHeader>

          <SettingList
            hasPermission={!!hasPermission}
            notificationsEnabled={notificationsEnabled}
            onToggle={toggleNotification}
          />
        </SettingSection>
      </ContentWrapper>
    </Container>
  );
};

export default NotificationSettingsSection;

// 앱에서만 열리는 화면이라 모바일 기준 제목 아래 간격(20px)만 쓴다
const Container = styled.div`
  width: 100%;

  display: flex;
  gap: 20px;
  flex-direction: column;
`;

const ContentWrapper = styled.div`
  display: flex;
  gap: 24px;
  flex-direction: column;
`;

const Title = styled.h2`
  margin: 0;

  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t9Bold};
`;

const SettingSection = styled.div`
  display: flex;
  gap: 12px;
  flex-direction: column;
`;

const SectionHeader = styled.div`
  display: flex;
  gap: 4px;
  flex-direction: column;
`;

const GoToDeviceSettingSection = styled.button`
  width: 100%;
  padding: 12px 16px;
  border: 1px solid ${({ theme }) => theme.colors.primaryInfo};
  border-radius: 8px;

  display: flex;
  gap: 4px;
  flex-direction: column;

  background-color: ${({ theme }) => theme.colors.primaryInfo};
`;

const InfoText = styled.p`
  display: flex;
  gap: 4px;

  color: ${({ theme }) => theme.colors.primaryBomBom};
  font: ${({ theme }) => theme.fonts.t6Regular};
  text-align: left;
`;

const SubInfoText = styled.span`
  display: flex;
  align-items: center;
  align-self: flex-end;

  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t6Regular};
`;

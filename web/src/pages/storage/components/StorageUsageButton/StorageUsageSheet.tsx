import { Button } from '@bombom/shared/ui-web';
import { useTheme } from '@emotion/react';
import styled from '@emotion/styled';
import { useTranslation } from 'react-i18next';
import { MAX_STORAGE_COUNT } from '../../constants/storage';
import ProgressBar from '@/components/ProgressBar/ProgressBar';
import { observeExposure } from '@/libs/posthog/exposure';
import { calculateRate } from '@/utils/math';

const USAGE_GUIDE_KEYS = [
  'autoDelete',
  'keepReceiving',
  'bookmarkExcluded',
  'deletedGone',
] as const;

interface StorageUsageSheetProps {
  titleId: string;
  usedCount: number;
  isNearlyFull: boolean;
  onSelectDelete: () => void;
}

const StorageUsageSheet = ({
  titleId,
  usedCount,
  isNearlyFull,
  onSelectDelete,
}: StorageUsageSheetProps) => {
  const { t } = useTranslation();
  const theme = useTheme();
  const rate = calculateRate(usedCount, MAX_STORAGE_COUNT);

  return (
    <Container>
      <Title id={titleId}>{t('storage.usage.title')}</Title>
      <UsageSection
        ref={observeExposure('storage_usage_viewed', {
          value: Math.floor(rate / 10) * 10,
        })}
      >
        <UsageProgressBar
          rate={rate}
          gaugeColor={isNearlyFull ? theme.colors.categoryRed : undefined}
          caption={t('storage.usage.caption', {
            current: usedCount,
            max: MAX_STORAGE_COUNT,
          })}
        />
      </UsageSection>
      <GuideList>
        {USAGE_GUIDE_KEYS.map((key) => (
          <GuideItem key={key}>
            {t(`storage.usage.${key}`, { max: MAX_STORAGE_COUNT })}
          </GuideItem>
        ))}
      </GuideList>
      <SelectDeleteButton variant="outlined" onClick={onSelectDelete}>
        {t('storage.controls.selectDelete')}
      </SelectDeleteButton>
    </Container>
  );
};

export default StorageUsageSheet;

const Container = styled.div`
  width: 100%;
  padding: 0 4px ${({ theme }) => theme.safeArea.bottom};

  display: flex;
  gap: 16px;
  flex-direction: column;
`;

const Title = styled.h2`
  color: ${({ theme }) => theme.colors.textPrimary};
  font: ${({ theme }) => theme.fonts.t7Bold};
`;

const UsageSection = styled.div``;

const UsageProgressBar = styled(ProgressBar)`
  display: flex;
  gap: 8px;
  flex-direction: column;
`;

const GuideList = styled.ul`
  padding-left: 16px;

  display: flex;
  gap: 4px;
  flex-direction: column;

  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t4Regular};

  list-style: disc;
  word-break: keep-all;
`;

const GuideItem = styled.li``;

const SelectDeleteButton = styled(Button)`
  width: 100%;
  min-height: 48px;
  border-radius: 12px;

  font: ${({ theme }) => theme.fonts.t5SemiBold};
`;

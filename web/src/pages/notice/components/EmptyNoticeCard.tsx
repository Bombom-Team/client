import { Megaphone } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import EmptyState from '@/components/EmptyState/EmptyState';

const EmptyNoticeCard = () => {
  const { t } = useTranslation();

  return (
    <EmptyState
      icon={Megaphone}
      title={t('notice.emptyTitle')}
      description={t('notice.emptyLead')}
    />
  );
};

export default EmptyNoticeCard;

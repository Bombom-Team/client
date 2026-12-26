import { SearchX } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import EmptyState from '@/components/EmptyState/EmptyState';

const EmptySearchCard = () => {
  const { t } = useTranslation();

  return (
    <EmptyState
      icon={SearchX}
      title={t('storage.search.emptyTitle')}
      description={t('storage.search.emptyLead')}
    />
  );
};

export default EmptySearchCard;

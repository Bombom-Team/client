import { Search } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import EmptyState from '@/components/EmptyState/EmptyState';

const InvalidSearchCard = () => {
  const { t } = useTranslation();

  return (
    <EmptyState
      icon={Search}
      title={t('storage.search.tooShort')}
      description={t('storage.search.tooShortLead')}
    />
  );
};

export default InvalidSearchCard;

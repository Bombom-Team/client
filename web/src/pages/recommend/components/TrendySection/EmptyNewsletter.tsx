import { SearchX } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import RequestNewsletterButton from './RequestNewsletterButton';
import EmptyState from '@/components/EmptyState/EmptyState';

const EmptyNewsletter = () => {
  const { t } = useTranslation();

  return (
    <EmptyState
      icon={SearchX}
      title={t('recommend.trendy.emptyTitle')}
      description={t('recommend.trendy.emptyDescription')}
    >
      <RequestNewsletterButton />
    </EmptyState>
  );
};

export default EmptyNewsletter;

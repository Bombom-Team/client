import { Button } from '@bombom/shared/ui-web';
import { SearchX } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import RequestNewsletterButton from './RequestNewsletterButton';
import EmptyState from '@/components/EmptyState/EmptyState';

interface EmptyNewsletterProps {
  onReset?: () => void;
}

const EmptyNewsletter = ({ onReset }: EmptyNewsletterProps) => {
  const { t } = useTranslation();

  if (onReset) {
    return (
      <EmptyState
        icon={SearchX}
        title={t('recommend.trendy.countryEmpty')}
        description={t('recommend.trendy.countryHint')}
      >
        <Button onClick={onReset}>{t('recommend.trendy.resetFilters')}</Button>
      </EmptyState>
    );
  }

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

import { Link, useLocation } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

interface RecapReturnLinkProps {
  label?: 'close' | 'home' | 'back';
}

const RecapReturnLink = ({ label = 'close' }: RecapReturnLinkProps) => {
  const { t } = useTranslation();
  const fromActivity = useLocation({
    select: (location) => !!location.state.recapMonth,
  });
  const close = `${t('recap.close')} ×`;

  if (fromActivity) {
    return (
      <Link to="/my/reading-activity" state replace>
        {label === 'close' ? close : t('recap.returnToActivity')}
      </Link>
    );
  }

  return (
    <Link to="/today">{label === 'close' ? close : t(`recap.${label}`)}</Link>
  );
};

export default RecapReturnLink;

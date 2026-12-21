import { Button } from '@bombom/shared/ui-web';
import { useTranslation } from 'react-i18next';
import { useSharePost } from '@/pages/blog/hooks/useSharePost';
import ShareIcon from '#/assets/svg/share.svg';

const ShareButton = () => {
  const { t } = useTranslation();
  const { copyShareLink } = useSharePost();

  return (
    <Button variant="outlined" onClick={copyShareLink}>
      <ShareIcon width={16} height={16} />
      {t('blog.sharePost')}
    </Button>
  );
};

export default ShareButton;

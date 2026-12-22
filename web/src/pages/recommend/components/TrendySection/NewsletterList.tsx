import { useDevice } from '@bombom/shared/ui-web';
import EmptyNewsletter from './EmptyNewsletter';
import NewsletterCardList from './NewsletterCardList';
import NewsletterCarousel from './NewsletterCarousel';
import RequestNewsletterCard from './RequestNewsletterCard';
import type { Newsletter } from '@/types/newsletter';

interface NewsletterListProps {
  newsletters: Newsletter[];
  listId?: string;
  handleCardClick: (newsletter: Newsletter) => void;
}

const NewsletterList = ({
  newsletters,
  listId,
  handleCardClick,
}: NewsletterListProps) => {
  const device = useDevice();

  if (newsletters.length === 0) {
    return <EmptyNewsletter />;
  }

  return device === 'mobile' ? (
    <NewsletterCarousel
      listId={listId}
      newsletters={newsletters}
      handleCardClick={handleCardClick}
      trailing={<RequestNewsletterCard />}
    />
  ) : (
    <NewsletterCardList
      listId={listId}
      newsletters={newsletters}
      handleCardClick={handleCardClick}
      trailing={<RequestNewsletterCard />}
    />
  );
};

export default NewsletterList;

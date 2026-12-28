import { useDevice } from '@bombom/shared/ui-web';
import EmptyNewsletter from './EmptyNewsletter';
import NewsletterCardList from './NewsletterCardList';
import NewsletterCarousel from './NewsletterCarousel';
import RequestNewsletterCard from './RequestNewsletterCard';
import type { Newsletter } from '@/types/newsletter';

interface NewsletterListProps {
  newsletters: Newsletter[];
  onReset?: () => void;
  showCountry: boolean;
  listId?: string;
  handleCardClick: (newsletter: Newsletter) => void;
}

const NewsletterList = ({
  newsletters,
  showCountry,
  onReset,
  listId,
  handleCardClick,
}: NewsletterListProps) => {
  const device = useDevice();

  if (newsletters.length === 0) {
    return <EmptyNewsletter onReset={onReset} />;
  }

  return device === 'mobile' ? (
    <NewsletterCarousel
      showCountry={showCountry}
      listId={listId}
      newsletters={newsletters}
      handleCardClick={handleCardClick}
      trailing={<RequestNewsletterCard />}
    />
  ) : (
    <NewsletterCardList
      showCountry={showCountry}
      listId={listId}
      newsletters={newsletters}
      handleCardClick={handleCardClick}
      trailing={<RequestNewsletterCard />}
    />
  );
};

export default NewsletterList;

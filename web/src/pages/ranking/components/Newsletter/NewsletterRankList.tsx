import styled from '@emotion/styled';
import NewsletterRankingItem from './NewsletterRankingItem';
import { useShowMoreRanks } from '../../hooks/useShowMoreRanks';
import RankList from '../RankList';
import ShowMoreRanksButton from '../ShowMoreRanksButton';
import type { NewsletterRankItem } from '@/apis/newsletters/newsletters.api';

interface NewsletterRankListProps {
  newsletters: NewsletterRankItem[];
  onSubscribe: (newsletter: NewsletterRankItem) => void;
}

const NewsletterRankList = ({
  newsletters,
  onSubscribe,
}: NewsletterRankListProps) => {
  const { visibleRanks, nextRange, showMore } = useShowMoreRanks(newsletters);

  return (
    <Container>
      <RankList>
        {visibleRanks.map((newsletter) => (
          <NewsletterRankingItem
            key={newsletter.newsletterId}
            newsletter={newsletter}
            onSubscribe={onSubscribe}
          />
        ))}
      </RankList>
      {nextRange && (
        <ShowMoreRanksButton
          start={nextRange.start}
          end={nextRange.end}
          onClick={showMore}
        />
      )}
    </Container>
  );
};

export default NewsletterRankList;

const Container = styled.div`
  display: flex;
  flex-direction: column;
`;

import styled from '@emotion/styled';
import { useQuery } from '@tanstack/react-query';
import { queries } from '@/apis/queries';
import { observeExposure } from '@/libs/posthog/exposure';
import ChallengeCard from '@/pages/challenge/index/components/ChallengeCard/ChallengeCard';

const ChallengeSection = () => {
  const { data: challenges } = useQuery(queries.challengeSummaries());

  return (
    <Container
      ref={observeExposure('recommend_section_viewed', {
        section: 'challenge',
      })}
    >
      {challenges?.slice(0, 2).map((challenge, index) => (
        <ChallengeCard position={index + 1} key={challenge.id} {...challenge} />
      ))}
    </Container>
  );
};

export default ChallengeSection;

const Container = styled.section`
  display: grid;
  gap: 16px;

  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
`;

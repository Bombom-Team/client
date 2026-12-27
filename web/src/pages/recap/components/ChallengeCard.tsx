import styled from '@emotion/styled';
import { Link } from '@tanstack/react-router';
import { ArrowRight } from 'lucide-react';
import ChallengeArtwork from './ChallengeArtwork';
import type { Recap } from '@/apis/recap/recap.api';
import Bronze from '#/assets/avif/challenge-bronze-medal.avif';
import Gold from '#/assets/avif/challenge-gold-medal.avif';
import Silver from '#/assets/avif/challenge-silver-medal.avif';

const medalTypes = [
  { grade: 'GOLD', label: '금메달', image: Gold },
  { grade: 'SILVER', label: '은메달', image: Silver },
  { grade: 'BRONZE', label: '동메달', image: Bronze },
] as const;

type Challenge = Recap['challenge'];

export const challengeCopy = ({
  completedCount,
  averageAttendanceRate,
}: Challenge) => {
  if (completedCount > 0) {
    return [
      `챌린지 ${completedCount}개를 수료했어요`,
      `보호일을 포함한 ${completedCount > 1 ? '평균 ' : ''}출석률은 ${averageAttendanceRate}%예요.`,
    ] as const;
  }
  return [
    '다음엔 함께 읽어 볼까요?',
    '하루 한 편, 뉴스레터로 시작해 보세요.',
  ] as const;
};

export const ChallengeCard = ({ challenge }: { challenge: Challenge }) => {
  const { completedCount, participatedCount, medals } = challenge;
  if (completedCount > 0) {
    if (!medals.length) {
      return (
        <Invite>
          <small>챌린지 수료 기록</small>
          <strong>
            {participatedCount}개 참여 · {completedCount}개 수료
          </strong>
        </Invite>
      );
    }
    const title = medals[0]?.title;
    const sharedTitle = medals.every((medal) => medal.title === title)
      ? title
      : undefined;
    const counts = { GOLD: 0, SILVER: 0, BRONZE: 0 };
    for (const { grade } of medals) counts[grade]++;

    return (
      <>
        {sharedTitle && <SharedTitle>{sharedTitle}</SharedTitle>}
        <Medals>
          {medalTypes
            .filter(({ grade }) => counts[grade] > 0)
            .map(({ grade, image, label }) => (
              <div key={grade}>
                <img src={image} alt="" />
                <small>{label}</small>
                <strong>{counts[grade]}개</strong>
              </div>
            ))}
        </Medals>
        {completedCount > medals.length && (
          <small>수료한 챌린지 중 {medals.length}개에서 메달을 받았어요.</small>
        )}
      </>
    );
  }
  return (
    <Invite>
      <ChallengeArtwork />
      <Caption>
        <strong>읽기 챌린지 초대장</strong>
        <span>
          매일 도착하는 뉴스레터로
          <br />
          함께 읽는 습관을 만들어요
        </span>
      </Caption>
      <Link to="/challenge">
        챌린지 둘러보기 <ArrowRight size={17} aria-hidden />
      </Link>
    </Invite>
  );
};

const Invite = styled.div`
  padding: 6px 0 12px;

  display: grid;
  gap: 16px;
  justify-items: center;

  > strong {
    font: ${({ theme }) => theme.fonts.t11Bold};
  }

  a {
    min-height: 46px;
    padding: 12px 22px;
    border-radius: 32px;

    display: inline-flex;
    gap: 10px;
    align-items: center;

    background: #1d282a;
    color: white;
    font: ${({ theme }) => theme.fonts.t6Bold};

    &:hover {
      background: #b94300;
    }
  }
`;
const Caption = styled.div`
  display: grid;
  gap: 8px;

  text-align: center;

  strong {
    font: ${({ theme }) => theme.fonts.t10Bold};
    letter-spacing: -0.045em;
  }

  span {
    color: #585852;
    font: ${({ theme }) => theme.fonts.t6Regular};
  }
`;

const SharedTitle = styled.strong`
  text-align: center;
`;

const Medals = styled.div`
  padding: 20px 0;

  display: flex;
  gap: 16px 4%;
  flex-wrap: wrap;
  justify-content: center;

  div {
    min-width: min(100%, 4.5rem);
    max-width: 38%;

    display: grid;
    gap: 8px;
    flex: 1;
    justify-items: center;

    grid-template-columns: minmax(0, 1fr);
  }

  div:only-child {
    max-width: min(62%, 180px);
  }

  img {
    width: 100%;
    height: auto;

    aspect-ratio: 1;
  }

  strong {
    font: ${({ theme }) => theme.fonts.t10Bold};
    letter-spacing: -0.04em;
  }
`;

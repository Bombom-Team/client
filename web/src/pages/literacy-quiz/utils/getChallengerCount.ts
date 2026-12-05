import type { GetLiteracyQuizSummaryResponse } from '@/apis/literacyQuiz/literacyQuiz.api';

// 시작 화면 '응시 인원'은 한 번이라도 시작한 사람 수(challengerCount)를 쓴다.
// 서버가 아직 challengerCount를 주지 않으면 제출을 마친 수(participantCount)로 대신한다.
export const getChallengerCount = (
  summary: GetLiteracyQuizSummaryResponse | undefined,
) => summary?.challengerCount ?? summary?.participantCount ?? 0;

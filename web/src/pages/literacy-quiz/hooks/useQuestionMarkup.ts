import { useMemo } from 'react';
import { addWatermark } from '../utils/addWatermark';
import type { LiteracyQuestion } from '../types/literacyQuiz';

// 발문·지문 HTML 객체를 한 번만 만든다.
// React 19는 dangerouslySetInnerHTML에 새 객체가 오면 내용이 같아도 innerHTML을 다시 쓴다.
// 타이머가 매초 시험지를 다시 그릴 때마다 지문이 새로 만들어지면 iOS Safari가 스크롤 위치를 되돌린다.
export const useQuestionMarkup = (index: number, question: LiteracyQuestion) =>
  useMemo(
    () => ({
      stemMarkup: { __html: `${index + 1}. ${question.stemHtml}` },
      passageMarkup: { __html: addWatermark(question.passageHtml) },
    }),
    [index, question.stemHtml, question.passageHtml],
  );

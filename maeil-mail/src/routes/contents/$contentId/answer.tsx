import styled from '@emotion/styled';
import { useQuery } from '@tanstack/react-query';
import { createFileRoute } from '@tanstack/react-router';
import { useEffect, useRef } from 'react';
import { queries } from '@/apis/queries';
import ChatIcon from '@/assets/svg/chat.svg';
import Header from '@/components/Header/Header';

import { MAEIL_MAIL_URL } from '@/constants/urls';
import { track } from '@/libs/posthog';

export const Route = createFileRoute('/contents/$contentId/answer')({
  validateSearch: (search: { articleId?: string | number }) => {
    const articleId = Number(search.articleId);

    return {
      articleId: Number.isNaN(articleId) ? undefined : articleId,
    };
  },
  loader: ({ context: { queryClient }, params }) =>
    queryClient
      .ensureQueryData(queries.answer({ contentId: params.contentId }))
      .catch(() => null),
  head: ({ loaderData, params }) => {
    const url = `${MAEIL_MAIL_URL}/contents/${params.contentId}/answer`;
    const title = loaderData?.title
      ? `매일메일 | ${loaderData.title}`
      : '매일메일 | 정답 조회';
    const description = loaderData?.title
      ? `${loaderData.title} — 매일메일 정답 확인`
      : '매일메일 기술 면접 질문 정답 조회';

    return {
      meta: [
        { title },
        { name: 'description', content: description },
        { property: 'og:url', content: url },
        { property: 'og:title', content: title },
        { property: 'og:description', content: description },
        { name: 'twitter:title', content: title },
        { name: 'twitter:description', content: description },
      ],
      links: [{ rel: 'canonical', href: url }],
    };
  },
  component: RouteComponent,
});

function RouteComponent() {
  const { contentId } = Route.useParams();
  const { articleId } = Route.useSearch();
  const { data, isError, isLoading } = useQuery(queries.answer({ contentId }));
  const {
    data: myAnswer,
    isError: isMyAnswerError,
    isLoading: isMyAnswerLoading,
  } = useQuery({
    ...queries.myAnswer({ articleId: articleId ?? 0 }),
    enabled: articleId !== undefined,
  });

  const viewedRef = useRef<string | undefined>(undefined);
  useEffect(() => {
    if (!data || isMyAnswerLoading || viewedRef.current === contentId) return;
    viewedRef.current = contentId;
    track('maeil_mail_answer_viewed', {
      has_answer: Boolean(myAnswer?.answer),
    });
  }, [contentId, data, isMyAnswerLoading, myAnswer]);
  const showMyAnswer =
    articleId !== undefined &&
    !isMyAnswerError &&
    (isMyAnswerLoading || Boolean(myAnswer?.answer));

  return (
    <Container>
      <Header />

      <ContentWrapper>
        {data?.title && <QuestionTitle>{data.title}</QuestionTitle>}

        <AnswerGrid $hasMyAnswer={showMyAnswer}>
          <ModelAnswerSection $hasMyAnswer={showMyAnswer}>
            {isLoading && <StateText>답안을 불러오고 있어요.</StateText>}
            {isError && (
              <StateText>
                답안을 불러오지 못했어요. 다시 시도해 주세요.
              </StateText>
            )}
            {data?.answer && (
              <AnswerContent
                dangerouslySetInnerHTML={{
                  __html: data.answer,
                }}
              />
            )}
          </ModelAnswerSection>

          {showMyAnswer && (
            <MyAnswerSection>
              <MyAnswerHeader>
                <ChatIcon aria-hidden />
                <SectionTitle>내 답변</SectionTitle>
              </MyAnswerHeader>
              <MyAnswerBox>
                {isMyAnswerLoading && (
                  <MyAnswerStateText>
                    제출한 답변을 불러오고 있어요.
                  </MyAnswerStateText>
                )}
                {myAnswer?.answer && (
                  <MyAnswerText>{myAnswer.answer}</MyAnswerText>
                )}
              </MyAnswerBox>
            </MyAnswerSection>
          )}
        </AnswerGrid>
      </ContentWrapper>
    </Container>
  );
}

const Container = styled.main`
  min-height: 100dvh;
  padding-top: calc(${({ theme }) => theme.heights.headerPC} + 40px);

  background-color: ${({ theme }) => theme.colors.white};

  @media (width <= 768px) {
    padding-top: calc(
      ${({ theme }) =>
        `${theme.heights.headerMobile} + ${theme.safeArea.top} + 40px`}
    );
  }
`;

const ContentWrapper = styled.div`
  width: 100%;
  max-width: 1360px;
  margin: 0 auto;
  padding: 24px;

  @media (width <= 768px) {
    padding: 24px 20px 40px;
  }
`;

const QuestionTitle = styled.h1`
  max-width: 1240px;
  margin-top: 24px;

  color: ${({ theme }) => theme.colors.navy};
  font: ${({ theme }) => theme.fonts.t12Bold};

  word-break: keep-all;

  @media (width <= 768px) {
    margin-top: 16px;
    font: ${({ theme }) => theme.fonts.t11Bold};
  }
`;

const AnswerGrid = styled.div<{ $hasMyAnswer: boolean }>`
  margin-top: 48px;

  display: grid;

  grid-template-columns: ${({ $hasMyAnswer }) =>
    $hasMyAnswer ? 'minmax(0, 1fr) minmax(360px, 504px)' : 'minmax(0, 1fr)'};

  @media (width <= 960px) {
    margin-top: 48px;
    grid-template-columns: 1fr;
  }
`;

const ModelAnswerSection = styled.section<{ $hasMyAnswer: boolean }>`
  min-width: 0;
  padding-right: ${({ $hasMyAnswer }) => ($hasMyAnswer ? '56px' : '0')};

  @media (width <= 960px) {
    padding-right: 0;
  }
`;

const MyAnswerSection = styled.aside`
  min-width: 0;
  padding-left: 56px;
  border-left: 1px solid ${({ theme }) => theme.colors.dividers};

  @media (width <= 960px) {
    margin-top: 40px;
    padding-top: 40px;
    padding-left: 0;
    border-top: 1px solid ${({ theme }) => theme.colors.dividers};
    border-left: 0;
  }
`;

const SectionTitle = styled.h2`
  color: #98a2b3;
  font: ${({ theme }) => theme.fonts.t5Bold};
`;

const StateText = styled.p`
  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t6Regular};
`;

const AnswerContent = styled.article`
  color: #344054;
  font: ${({ theme }) => theme.fonts.t8Regular};

  word-break: keep-all;

  h2 {
    margin: 42px 0 18px;

    color: ${({ theme }) => theme.colors.navy};
    font: ${({ theme }) => theme.fonts.t11Bold};
  }

  h2:first-of-type {
    margin-top: 0;
  }

  h3 {
    margin: 32px 0 12px;

    color: ${({ theme }) => theme.colors.navy};
    font: ${({ theme }) => theme.fonts.t8Bold};
  }

  p {
    margin: 0 0 22px;
  }

  strong {
    color: ${({ theme }) => theme.colors.navy};
    font-weight: 700;
  }

  pre {
    margin: 20px 0 28px;
    padding: 20px;
    border-radius: 8px;

    background-color: #f6f8fa;

    overflow-x: auto;
  }

  code {
    border-radius: 4px;

    background-color: #f6f8fa;
    color: ${({ theme }) => theme.colors.navy};
    font-family: SFMono-Regular, Consolas, 'Liberation Mono', Menlo, monospace;
  }

  p code,
  li code {
    padding: 2px 4px;
  }

  pre code {
    padding: 0;

    font-size: 0.9375rem;
    line-height: 1.7;
    white-space: pre;
  }

  ul {
    margin: 12px 0 0;
    padding-left: 24px;
  }

  li {
    margin-top: 8px;
  }

  a {
    color: ${({ theme }) => theme.colors.info};
    text-decoration: underline;
  }

  @media (width <= 768px) {
    font: ${({ theme }) => theme.fonts.t6Regular};

    h2 {
      font: ${({ theme }) => theme.fonts.t10Bold};
    }

    h3 {
      font: ${({ theme }) => theme.fonts.t7Bold};
    }
  }
`;

const MyAnswerHeader = styled.div`
  display: flex;
  gap: 8px;
  align-items: center;

  color: #98a2b3;

  svg {
    width: 22px;
    height: 22px;

    flex-shrink: 0;
  }
`;

const MyAnswerBox = styled.div`
  min-height: 234px;
  margin-top: 28px;
  padding: 32px 36px;
  border: 1px solid ${({ theme }) => theme.colors.dividers};
  border-radius: 12px;

  background-color: #f8fafc;

  @media (width <= 768px) {
    padding: 24px;
  }
`;

const MyAnswerText = styled.p`
  color: ${({ theme }) => theme.colors.navy};
  font: ${({ theme }) => theme.fonts.t6Regular};
  line-height: 1.7;
  white-space: pre-line;

  word-break: keep-all;
`;

const MyAnswerStateText = styled.p`
  color: ${({ theme }) => theme.colors.textTertiary};
  font: ${({ theme }) => theme.fonts.t6Regular};
  font-style: italic;
`;

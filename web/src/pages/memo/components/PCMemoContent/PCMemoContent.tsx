import styled from '@emotion/styled';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { queries } from '@/apis/queries';
import Pagination from '@/components/Pagination/Pagination';
import Skeleton from '@/components/Skeleton/Skeleton';
import { trackPostHogEvent } from '@/libs/posthog/posthog';
import { useTrackedView } from '@/libs/posthog/useTrackedView';
import ReadOnlyMemoCard from '@/pages/detail/components/MemoCard/ReadOnlyMemoCard';
import EmptyLetterCard from '@/pages/today/components/EmptyLetterCard/EmptyLetterCard';
import type { GetHighlightsParams } from '@/apis/highlight/highlight.api';

interface PCMemoContentProps {
  baseQueryParams: GetHighlightsParams;
  onPageChange: (page: number) => void;
  page: number;
  resetPage: () => void;
}

export default function PCMemoContent({
  baseQueryParams,
  onPageChange,
  page,
}: PCMemoContentProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const { data: highlights, isLoading } = useQuery(
    queries.highlights(baseQueryParams),
  );

  const totalPages = highlights?.totalPages ?? 1;
  const totalElements = highlights?.totalElements ?? 0;

  const highlightContent = highlights?.content ?? [];

  const haveNoContent = !isLoading && highlightContent.length === 0;

  useTrackedView('memo_list_viewed', { count: totalElements }, !!highlights);
  if (haveNoContent) return <EmptyLetterCard title={t('archive.memo.empty')} />;

  return (
    <>
      <SummaryBar>
        {isLoading ? (
          <Skeleton width="80px" height="20px" />
        ) : (
          <ResultsInfo>
            {t('archive.memo.total', { count: totalElements })}
          </ResultsInfo>
        )}
      </SummaryBar>

      <MemoList>
        {highlightContent.map((highlight) => (
          <li key={highlight.id}>
            <ReadOnlyMemoCard
              data={highlight}
              as="button"
              onClick={() => {
                trackPostHogEvent('memo_article_clicked', {
                  article_id: highlight.articleId,
                  highlight_id: highlight.id,
                  has_memo: !!highlight.memo,
                });
                navigate({
                  to: '/articles/$articleId',
                  params: { articleId: String(highlight.articleId) },
                  search: { highlightId: highlight.id },
                });
              }}
            />
          </li>
        ))}
      </MemoList>

      {totalPages > 1 && (
        <Pagination
          currentPage={page + 1}
          totalPages={totalPages}
          onPageChange={(pageNum) => onPageChange(pageNum - 1)}
        />
      )}
    </>
  );
}

const SummaryBar = styled.div`
  width: 100%;
  margin-bottom: 24px;

  display: flex;
  align-items: center;
  justify-content: space-between;
`;

const ResultsInfo = styled.div`
  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t5Regular};
`;

const MemoList = styled.ul`
  width: 100%;
  margin-bottom: 32px;

  display: grid;
  gap: 16px;

  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
`;

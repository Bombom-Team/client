import { createFileRoute } from '@tanstack/react-router';
import { Suspense } from 'react';
import { ErrorBoundary } from 'react-error-boundary';
import { Layout } from '@/components/Layout';
import { InquiryCategoryManager } from '@/pages/inquiries/InquiryCategoryManager';
import { InquiryNavLinks } from '@/pages/inquiries/InquiryNavLinks';

export const Route = createFileRoute('/_admin/inquiries/')({
  component: InquiryCategoriesPage,
});

function InquiryCategoriesPage() {
  return (
    <Layout
      title="문의 카테고리 관리"
      rightAction={<InquiryNavLinks current="/inquiries" />}
    >
      <ErrorBoundary fallback={<div>에러가 발생했습니다.</div>}>
        <Suspense fallback={<div>로딩 중...</div>}>
          <InquiryCategoryManager />
        </Suspense>
      </ErrorBoundary>
    </Layout>
  );
}

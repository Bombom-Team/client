import styled from '@emotion/styled';
import { createFileRoute } from '@tanstack/react-router';
import { Suspense } from 'react';
import { ErrorBoundary } from 'react-error-boundary';
import { Layout } from '@/components/Layout';
import { InquiryNavLinks } from '@/pages/inquiries/InquiryNavLinks';
import { InquiryPermissionManager } from '@/pages/inquiries/InquiryPermissionManager';
import { InquiryVisibilitySetting } from '@/pages/inquiries/InquiryVisibilitySetting';

export const Route = createFileRoute('/_admin/inquiries/settings')({
  component: InquirySettingsPage,
});

function InquirySettingsPage() {
  return (
    <Layout
      title="문의 설정"
      rightAction={<InquiryNavLinks current="/inquiries/settings" />}
    >
      <Sections>
        {/* 섹션마다 경계를 두어, 한 설정을 불러오지 못해도 다른 설정은 쓸 수 있게 한다. */}
        <ErrorBoundary fallback={<div>노출 기간을 불러오지 못했습니다.</div>}>
          <Suspense fallback={<div>로딩 중...</div>}>
            <InquiryVisibilitySetting />
          </Suspense>
        </ErrorBoundary>
        <ErrorBoundary fallback={<div>권한 보유자를 불러오지 못했습니다.</div>}>
          <Suspense fallback={<div>로딩 중...</div>}>
            <InquiryPermissionManager />
          </Suspense>
        </ErrorBoundary>
      </Sections>
    </Layout>
  );
}

const Sections = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing.lg};
  flex-direction: column;
`;

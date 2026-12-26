import { useDevice } from '@bombom/shared/ui-web';
import { createFileRoute, Navigate } from '@tanstack/react-router';
import MyPageHub from '@/pages/my-page/components/MyPageHub/MyPageHub';

export const Route = createFileRoute('/_bombom/_main/my/')({
  component: MyIndexPage,
});

function MyIndexPage() {
  const device = useDevice();
  const isPC = device === 'pc';

  // PC는 옆 탭으로 하위 화면을 고르므로 첫 탭을 바로 연다. 모바일은 하단 탭의 마이페이지가 메뉴 목록을 연다.
  if (isPC) return <Navigate to="/my/profile" replace />;

  return <MyPageHub />;
}

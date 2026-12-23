import { useDevice } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { createFileRoute, Outlet } from '@tanstack/react-router';
import HeaderNavButtons from '@/components/Header/HeaderNavButtons';
import MobileMainHeader from '@/components/Header/MobileMainHeader';
import { useActiveNav } from '@/hooks/useActiveNav';
import { useMyPageSubTab } from '@/pages/my-page/hooks/useMyPageSubTab';

export const Route = createFileRoute('/_bombom/_main')({
  component: RouteComponent,
});

function RouteComponent() {
  const activeNav = useActiveNav();
  const device = useDevice();
  const isPC = device === 'pc';
  // 마이페이지 하위 화면은 my 레이아웃이 뒤로가기 헤더를 그린다
  const isMyPageSubRoute = !!useMyPageSubTab();

  return (
    <>
      {!isPC && !isMyPageSubRoute && <MobileMainHeader />}
      <Outlet />
      {!isPC && (
        <>
          <BottomNavSafeArea />
          <BottomNavWrapper>
            <HeaderNavButtons activeNav={activeNav} device={device} />
          </BottomNavWrapper>
        </>
      )}
    </>
  );
}

const BottomNavSafeArea = styled.div`
  width: 100%;
  height: calc(
    ${({ theme }) => `${theme.heights.bottomNav} + ${theme.safeArea.bottom}`}
  );
`;

/*
 * 하단 탭은 화면 아래에 떠 있는 pill 형태다. 바깥 여백(8px)과 바 높이를 합쳐 theme.heights.bottomNav를 유지해
 * bottomNav 높이로 위치를 잡는 플로팅 버튼·하단 고정 요소의 간격이 바뀌지 않게 한다.
 * 반투명 흰색은 theme.colors.white 뒤에 16진수 불투명도를 붙인다(B3 ≈ 70%, B8 ≈ 72%).
 */
const BottomNavWrapper = styled.nav`
  position: fixed;
  right: 12px;
  bottom: calc(${({ theme }) => theme.safeArea.bottom} + 8px);
  left: 12px;
  z-index: ${({ theme }) => theme.zIndex.header};
  height: calc(${({ theme }) => theme.heights.bottomNav} - 8px);
  padding: 4px;
  border: 1px solid ${({ theme }) => `${theme.colors.white}B3`};
  border-radius: 28px;
  box-shadow:
    0 8px 24px rgb(0 0 0 / 12%),
    0 0 0 1px rgb(0 0 0 / 4%);

  display: flex;
  align-items: center;
  justify-content: space-around;

  background: ${({ theme }) => `${theme.colors.white}B8`};

  backdrop-filter: blur(20px) saturate(180%);
`;

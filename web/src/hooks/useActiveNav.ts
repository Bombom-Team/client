import { useRouterState } from '@tanstack/react-router';
import { useEffect, useRef } from 'react';
import type { Nav } from '@/types/nav';

const navMap: Record<string, Nav> = {
  // 투데이와 전체는 뉴스레터 메뉴의 두 탭이다
  '/today': 'storage',
  '/storage': 'storage',
  '/ranking': 'ranking',
  '/challenge': 'challenge',
  '/': 'recommend',
};

// 마이페이지는 하위 화면에서도 하단 탭의 마이페이지를 선택 상태로 둔다
const getNav = (pathname: string): Nav => {
  if (pathname === '/my' || pathname.startsWith('/my/')) return 'my';
  return navMap[pathname] ?? null;
};

export const useActiveNav = (): Nav => {
  const location = useRouterState({
    select: (state) => state.location.pathname,
  });

  const previousNavRef = useRef<Nav>(null);

  useEffect(() => {
    const nav = getNav(location);
    if (nav) {
      previousNavRef.current = nav;
    }
  }, [location]);

  return getNav(location) || previousNavRef.current;
};

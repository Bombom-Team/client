import styled from '@emotion/styled';
import { Outlet } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { useMyPageSubTab } from '../hooks/useMyPageSubTab';
import MobileDetailHeader from '@/components/Header/MobileDetailHeader';

const MyPageMobileLayout = () => {
  const { t } = useTranslation();
  const subTab = useMyPageSubTab();

  return (
    <>
      {/* 하위 화면은 _main의 메인 헤더 대신 뒤로가기 헤더를 쓴다 */}
      {subTab && <MobileDetailHeader title={t(`my.tabs.${subTab.labelKey}`)} />}
      <Container>
        <Outlet />
      </Container>
    </>
  );
};

export default MyPageMobileLayout;

const Container = styled.div`
  width: 100%;

  display: flex;
  flex-direction: column;
`;

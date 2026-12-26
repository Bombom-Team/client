import styled from '@emotion/styled';
import { useId } from 'react';
import { MOBILE_HORIZONTAL_PADDING } from '@/components/PageLayout/PageLayout.constants';
import type { PropsWithChildren } from 'react';

interface HubMenuSectionProps {
  title: string;
}

const HubMenuSection = ({
  title,
  children,
}: PropsWithChildren<HubMenuSectionProps>) => {
  const titleId = useId();

  return (
    <Container aria-labelledby={titleId}>
      <Title id={titleId}>{title}</Title>
      <MenuList>{children}</MenuList>
    </Container>
  );
};

export default HubMenuSection;

/*
 * 섹션 사이 굵은 구분선은 화면 좌우 끝까지 닿아야 해서, 페이지 좌우 여백만큼 바깥으로 넓힌다.
 */
const Container = styled.section`
  margin: 0 -${MOBILE_HORIZONTAL_PADDING}px;
  padding: 20px ${MOBILE_HORIZONTAL_PADDING}px 4px;
  border-top: 8px solid ${({ theme }) => theme.colors.dividers};

  display: flex;
  flex-direction: column;
`;

const Title = styled.h2`
  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t4SemiBold};
`;

const MenuList = styled.ul`
  margin-top: 4px;
`;

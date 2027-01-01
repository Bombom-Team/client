import { theme } from '@bombom/shared/theme';
import styled from '@emotion/styled';
import type { ComponentType, PropsWithChildren, SVGProps } from 'react';

const ICON_SIZE = 18;

interface PageTitleProps {
  icon: ComponentType<SVGProps<SVGSVGElement>>;
}

/**
 * 헤더 메뉴로 들어가는 화면의 맨 위 제목입니다.
 * 화면을 옮겨도 아이콘과 글자가 같은 자리에 오도록 화면마다 따로 만들지 않고 이 컴포넌트를 씁니다.
 */
const PageTitle = ({
  icon: Icon,
  children,
}: PropsWithChildren<PageTitleProps>) => {
  return (
    <Container>
      <IconBox>
        <Icon
          width={ICON_SIZE}
          height={ICON_SIZE}
          color={theme.colors.white}
          aria-hidden
        />
      </IconBox>
      <Title>{children}</Title>
    </Container>
  );
};

export default PageTitle;

const Container = styled.div`
  display: flex;
  gap: 8px;
  align-items: center;
`;

const IconBox = styled.div`
  width: 28px;
  height: 28px;
  border-radius: 50%;

  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;

  background-color: ${({ theme }) => theme.colors.primaryBomBom};
`;

const Title = styled.h1`
  font: ${({ theme }) => theme.fonts.t11Bold};
`;

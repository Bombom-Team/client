import styled from '@emotion/styled';
import { type PropsWithChildren } from 'react';

const CardFooter = ({ children }: PropsWithChildren) => {
  return <Footer>{children}</Footer>;
};

export default CardFooter;

const Footer = styled.div`
  margin-top: auto;

  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;

  & > :only-child {
    margin-left: auto;
  }
`;

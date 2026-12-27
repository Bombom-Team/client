import styled from '@emotion/styled';
import { Link } from '@tanstack/react-router';

const RecapBannerLink = styled(Link)`
  overflow: hidden;
  box-shadow: inset 0 0 0 1px #ece4d2;

  display: flex;
  align-items: center;
  justify-content: space-between;

  background:
    repeating-linear-gradient(
        118deg,
        #e9652b 0 13px,
        transparent 13px 22px,
        #557da2 22px 35px,
        transparent 35px 44px
      )
      top / 100% 5px no-repeat,
    #fff9eb;
  color: #203338;

  &:hover {
    background-color: #f6f0e4;
  }
`;

export default RecapBannerLink;

import { ChevronIcon } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { Link } from '@tanstack/react-router';
import { trackEvent } from '@/libs/googleAnalytics/gaEvents';

const ReadingActivityLink = () => {
  return (
    <Container
      to="/my/reading-activity"
      onClick={() =>
        trackEvent({
          category: 'ReadingActivity',
          action: '읽기 활동 진입',
          label: '둘러보기 랭킹',
        })
      }
    >
      내 읽기 활동 보기
      <ChevronIcon direction="right" width={16} height={16} />
    </Container>
  );
};

export default ReadingActivityLink;

const Container = styled(Link)`
  min-height: 36px;
  padding: 0 12px 0 16px;
  border: 1px solid ${({ theme }) => theme.colors.stroke};
  border-radius: 12px;

  display: flex;
  gap: 4px;
  align-items: center;
  align-self: center;

  background-color: ${({ theme }) => theme.colors.white};
  color: ${({ theme }) => theme.colors.textSecondary};
  font: ${({ theme }) => theme.fonts.t4Regular};

  text-decoration: none;

  &:hover {
    background-color: ${({ theme }) => theme.colors.backgroundHover};
  }
`;

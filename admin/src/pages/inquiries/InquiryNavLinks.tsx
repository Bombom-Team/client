import styled from '@emotion/styled';
import { Link } from '@tanstack/react-router';
import { FiMessageSquare, FiSettings, FiTag } from 'react-icons/fi';
import { Button } from '@/components/Button';

const INQUIRY_NAV_LINKS = [
  { to: '/inquiries/rooms', label: '채팅방 목록', Icon: FiMessageSquare },
  { to: '/inquiries', label: '카테고리 관리', Icon: FiTag },
  { to: '/inquiries/settings', label: '문의 설정', Icon: FiSettings },
] as const;

type InquiryNavPath = (typeof INQUIRY_NAV_LINKS)[number]['to'];

interface InquiryNavLinksProps {
  // 지금 보고 있는 화면. 자기 자신으로 가는 링크는 보여주지 않는다.
  current: InquiryNavPath;
}

// 문의 화면들의 헤더 오른쪽에 두는 화면 이동 버튼.
export function InquiryNavLinks({ current }: InquiryNavLinksProps) {
  return (
    <Container>
      {INQUIRY_NAV_LINKS.filter(({ to }) => to !== current).map(
        ({ to, label, Icon }) => (
          <Link key={to} to={to}>
            <NavButton variant="secondary">
              <Icon aria-hidden="true" />
              {label}
            </NavButton>
          </Link>
        ),
      )}
    </Container>
  );
}

const Container = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing.sm};
  align-items: center;
`;

// 아이콘 자체의 안쪽 여백 때문에 왼쪽이 넓어 보여, 왼쪽 여백만 한 단계 줄인다.
const NavButton = styled(Button)`
  padding-left: ${({ theme }) => theme.spacing.md};
`;

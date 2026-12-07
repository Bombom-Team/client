import styled from '@emotion/styled';
import { Link } from '@tanstack/react-router';
import { Button } from '@/components/Button';

const INQUIRY_NAV_LINKS = [
  { to: '/inquiries/rooms', label: '채팅방 목록' },
  { to: '/inquiries', label: '카테고리 관리' },
  { to: '/inquiries/settings', label: '문의 설정' },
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
        ({ to, label }) => (
          <Link key={to} to={to}>
            <Button variant="secondary">{label}</Button>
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

import styled from '@emotion/styled';
import InquiryResponseTimeNotice from '@/components/InquiryResponseTimeNotice/InquiryResponseTimeNotice';
import type { InquiryChatFrameProps } from '@/pages/support/inquiry/types/inquiryChat';
import type { PropsWithChildren } from 'react';

/**
 * PC 플로팅 패널 안에서 채팅방과 새 문의를 감싸는 틀이다.
 * 메시지 영역만 스크롤되도록 높이를 패널에 맞추고, 새 메시지 버튼의 위치 기준이 된다.
 */
const InquiryPanelChatLayout = ({
  header,
  footer,
  children,
}: PropsWithChildren<InquiryChatFrameProps>) => {
  return (
    <Container>
      <Header>
        {header && <HeaderRow>{header}</HeaderRow>}
        <InquiryResponseTimeNotice />
      </Header>

      {children}

      <Footer>{footer}</Footer>
    </Container>
  );
};

export default InquiryPanelChatLayout;

const Container = styled.div`
  position: relative;
  min-height: 0;
  padding: 0 16px;

  display: flex;
  flex: 1;
  flex-direction: column;
`;

const Header = styled.div`
  padding: 12px 0;
  border-bottom: 1px solid ${({ theme }) => theme.colors.stroke};

  display: flex;
  gap: 2px;
  flex-direction: column;
`;

const HeaderRow = styled.div`
  display: flex;
  gap: 8px;
  align-items: center;
  justify-content: space-between;
`;

const Footer = styled.div`
  padding-bottom: 16px;
`;

import styled from '@emotion/styled';
import { useQuery } from '@tanstack/react-query';
import { useState, type PropsWithChildren } from 'react';
import { FiChevronDown, FiChevronRight, FiX } from 'react-icons/fi';
import { inquiryRoomsQueries } from '@/apis/inquiries/inquiryRooms.query';
import {
  formatDateDivider,
  formatRelativeTime,
} from '@/lib/formatRelativeTime';
import { CopyableText } from '@/pages/inquiries/CopyableText';
import { InquiryAvatar } from '@/pages/inquiries/InquiryAvatar';
import { INQUIRY_STATUS_COLORS, INQUIRY_STATUS_LABELS } from '@/types/inquiry';

// 서버는 소문자 문자열을 그대로 내려준다. 모르는 값은 원문을 보여준다.
const PROVIDER_LABELS: Record<string, string> = {
  google: 'Google',
  apple: 'Apple',
};

// 이름을 찾지 못한 뉴스레터·카테고리에 쓰는 표시.
const MISSING_NAME = '-';

interface InquiryMemberHistoryPanelProps {
  roomId: number;
  onClose: () => void;
  // 이전 문의를 누르면 그 채팅방으로 옮긴다.
  onSelectRoom: (roomId: number) => void;
}

/**
 * 문의한 회원이 누구인지, 전에 어떤 문의를 했는지, 무엇을 구독하고 받았는지 보여준다.
 * 채팅방 헤더의 프로필을 눌러 연다. 탈퇴한 회원처럼 이력이 없으면 안내만 보여준다.
 */
export function InquiryMemberHistoryPanel({
  roomId,
  onClose,
  onSelectRoom,
}: InquiryMemberHistoryPanelProps) {
  const {
    data: history,
    isPending,
    isError,
  } = useQuery(inquiryRoomsQueries.memberHistory(roomId));

  return (
    <Container aria-label="회원 이력">
      <PanelHeader>
        <PanelTitle>회원 이력</PanelTitle>
        <CloseButton
          type="button"
          aria-label="회원 이력 닫기"
          onClick={onClose}
        >
          <FiX aria-hidden="true" />
        </CloseButton>
      </PanelHeader>

      {isPending && (
        <StatusText role="status">회원 이력을 불러오는 중입니다.</StatusText>
      )}
      {isError && <StatusText>회원 이력을 불러오지 못했습니다.</StatusText>}
      {history && !history.member && (
        <StatusText>탈퇴했거나 찾을 수 없는 회원입니다.</StatusText>
      )}

      {history?.member && (
        <>
          <HistorySection title="회원 정보">
            <MemberSummary>
              <InquiryAvatar name={history.member.nickname} />
              <MemberIdentity>
                <MemberName>{history.member.nickname}</MemberName>
                <MemberEmail value={history.member.email} />
              </MemberIdentity>
            </MemberSummary>
            <InfoList>
              <InfoTerm>가입 경로</InfoTerm>
              <InfoValue>
                {PROVIDER_LABELS[history.member.provider] ??
                  history.member.provider}
              </InfoValue>
              <InfoTerm>가입일</InfoTerm>
              <InfoValue>
                {formatDateDivider(history.member.createdAt)}
                <SubText>
                  {' '}
                  · {formatRelativeTime(history.member.createdAt)}
                </SubText>
              </InfoValue>
            </InfoList>
          </HistorySection>

          <HistorySection
            title="이전 문의"
            count={history.previousInquiries.length}
          >
            {history.previousInquiries.length === 0 ? (
              <EmptyText>이전 문의가 없습니다.</EmptyText>
            ) : (
              <RowList>
                {history.previousInquiries.map((inquiry) => (
                  <li key={inquiry.roomId}>
                    <InquiryButton
                      type="button"
                      onClick={() => onSelectRoom(inquiry.roomId)}
                    >
                      <RowMain>
                        <InquiryHeadline>
                          <RowTitle>
                            {inquiry.categoryName ?? MISSING_NAME}
                          </RowTitle>
                          <StatusBadge
                            $color={INQUIRY_STATUS_COLORS[inquiry.status]}
                          >
                            {INQUIRY_STATUS_LABELS[inquiry.status]}
                          </StatusBadge>
                        </InquiryHeadline>
                        <RowMeta>
                          #{inquiry.roomId} ·{' '}
                          {formatDateDivider(inquiry.createdAt)}
                        </RowMeta>
                      </RowMain>
                      <FiChevronRight aria-hidden="true" />
                    </InquiryButton>
                  </li>
                ))}
              </RowList>
            )}
          </HistorySection>

          <HistorySection
            title="구독 중인 뉴스레터"
            count={history.subscriptions.length}
          >
            {history.subscriptions.length === 0 ? (
              <EmptyText>구독 중인 뉴스레터가 없습니다.</EmptyText>
            ) : (
              <RowList>
                {history.subscriptions.map((subscription) => (
                  <Row key={subscription.newsletterId}>
                    <RowTitle>
                      {subscription.newsletterName ?? MISSING_NAME}
                    </RowTitle>
                    <RowSide>
                      {formatDateDivider(subscription.subscribedAt)}
                    </RowSide>
                  </Row>
                ))}
              </RowList>
            )}
          </HistorySection>

          <HistorySection
            title="최근 받은 아티클"
            count={history.recentArticles.length}
          >
            {history.recentArticles.length === 0 ? (
              <EmptyText>받은 아티클이 없습니다.</EmptyText>
            ) : (
              <RowList>
                {history.recentArticles.map((article) => (
                  <ArticleRow key={article.articleId}>
                    <ArticleSource>
                      <NewsletterLabel>
                        {article.newsletterName ?? MISSING_NAME}
                      </NewsletterLabel>
                      <RowSide>{formatRelativeTime(article.arrivedAt)}</RowSide>
                    </ArticleSource>
                    <ArticleTitle title={article.title}>
                      {article.title}
                    </ArticleTitle>
                  </ArticleRow>
                ))}
              </RowList>
            )}
          </HistorySection>
        </>
      )}
    </Container>
  );
}

interface HistorySectionProps {
  title: string;
  count?: number;
}

// 패널 안에서만 쓰는 접었다 펴는 섹션. 처음에는 모두 펼쳐 둔다.
const HistorySection = ({
  title,
  count,
  children,
}: PropsWithChildren<HistorySectionProps>) => {
  const [isOpen, setIsOpen] = useState(true);

  return (
    <Section>
      <SectionToggle
        type="button"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((prev) => !prev)}
      >
        {isOpen ? (
          <FiChevronDown aria-hidden="true" />
        ) : (
          <FiChevronRight aria-hidden="true" />
        )}
        <SectionTitle>{title}</SectionTitle>
        {count !== undefined && <SectionCount>{count}</SectionCount>}
      </SectionToggle>
      {isOpen && <SectionBody>{children}</SectionBody>}
    </Section>
  );
};

const Container = styled.aside`
  width: 320px;
  height: 100%;
  min-width: 320px;
  border-left: 1px solid ${({ theme }) => theme.colors.gray200};

  background-color: ${({ theme }) => theme.colors.white};

  overflow-y: auto;
`;

const PanelHeader = styled.div`
  padding: ${({ theme }) => `${theme.spacing.sm} ${theme.spacing.md}`};
  border-bottom: 1px solid ${({ theme }) => theme.colors.gray200};

  display: flex;
  align-items: center;
  justify-content: space-between;
`;

const PanelTitle = styled.h3`
  color: ${({ theme }) => theme.colors.gray900};
  font-weight: ${({ theme }) => theme.fontWeight.semibold};
  font-size: ${({ theme }) => theme.fontSize.base};
`;

const CloseButton = styled.button`
  padding: ${({ theme }) => theme.spacing.xs};
  border: none;
  border-radius: ${({ theme }) => theme.borderRadius.md};

  display: flex;

  background: none;
  color: ${({ theme }) => theme.colors.gray500};

  cursor: pointer;

  &:hover {
    background-color: ${({ theme }) => theme.colors.gray100};
    color: ${({ theme }) => theme.colors.gray900};
  }
`;

const StatusText = styled.p`
  padding: ${({ theme }) => theme.spacing.lg};

  color: ${({ theme }) => theme.colors.gray500};
  font-size: ${({ theme }) => theme.fontSize.sm};
  text-align: center;
`;

const Section = styled.section`
  border-bottom: 1px solid ${({ theme }) => theme.colors.gray100};
`;

const SectionToggle = styled.button`
  width: 100%;
  padding: ${({ theme }) => `${theme.spacing.sm} ${theme.spacing.md}`};
  border: none;

  display: flex;
  gap: ${({ theme }) => theme.spacing.xs};
  align-items: center;

  background: none;
  color: ${({ theme }) => theme.colors.gray500};

  cursor: pointer;
  transition: background-color 0.2s;

  &:hover {
    background-color: ${({ theme }) => theme.colors.gray50};
  }
`;

const SectionTitle = styled.span`
  color: ${({ theme }) => theme.colors.gray700};
  font-weight: ${({ theme }) => theme.fontWeight.semibold};
  font-size: ${({ theme }) => theme.fontSize.sm};
`;

const SectionCount = styled.span`
  color: ${({ theme }) => theme.colors.gray400};
  font-weight: ${({ theme }) => theme.fontWeight.medium};
  font-size: ${({ theme }) => theme.fontSize.sm};
`;

const SectionBody = styled.div`
  padding: ${({ theme }) => `0 ${theme.spacing.md} ${theme.spacing.md}`};
`;

const MemberSummary = styled.div`
  margin-bottom: ${({ theme }) => theme.spacing.md};

  display: flex;
  gap: ${({ theme }) => theme.spacing.sm};
  align-items: center;
`;

const MemberIdentity = styled.div`
  min-width: 0;

  display: flex;
  flex: 1;
  flex-direction: column;
`;

const MemberName = styled.span`
  color: ${({ theme }) => theme.colors.gray900};
  font-weight: ${({ theme }) => theme.fontWeight.medium};
`;

const MemberEmail = styled(CopyableText)`
  color: ${({ theme }) => theme.colors.gray500};
  font-size: ${({ theme }) => theme.fontSize.sm};
`;

const InfoList = styled.dl`
  display: grid;
  gap: ${({ theme }) => `${theme.spacing.xs} ${theme.spacing.md}`};

  font-size: ${({ theme }) => theme.fontSize.sm};

  grid-template-columns: auto 1fr;
`;

const InfoTerm = styled.dt`
  color: ${({ theme }) => theme.colors.gray500};
`;

const InfoValue = styled.dd`
  color: ${({ theme }) => theme.colors.gray900};
`;

const SubText = styled.span`
  color: ${({ theme }) => theme.colors.gray400};
`;

// 항목마다 칸을 나눠, 여러 개가 이어져도 어디서 끝나는지 보이게 한다.
const RowList = styled.ul`
  overflow: hidden;
  border: 1px solid ${({ theme }) => theme.colors.gray200};
  border-radius: ${({ theme }) => theme.borderRadius.md};

  & > li + li {
    border-top: 1px solid ${({ theme }) => theme.colors.gray100};
  }
`;

const Row = styled.li`
  padding: ${({ theme }) => `${theme.spacing.sm} ${theme.spacing.md}`};

  display: flex;
  gap: ${({ theme }) => theme.spacing.sm};
  align-items: center;
  justify-content: space-between;
`;

const RowMain = styled.div`
  min-width: 0;

  display: flex;
  gap: ${({ theme }) => theme.spacing.xs};
  flex: 1;
  flex-direction: column;
`;

const RowTitle = styled.span`
  overflow: hidden;

  color: ${({ theme }) => theme.colors.gray900};
  font-size: ${({ theme }) => theme.fontSize.sm};
  white-space: nowrap;

  text-overflow: ellipsis;
`;

const RowMeta = styled.span`
  color: ${({ theme }) => theme.colors.gray500};
  font-size: ${({ theme }) => theme.fontSize.xs};
`;

const RowSide = styled.span`
  flex-shrink: 0;

  color: ${({ theme }) => theme.colors.gray400};
  font-size: ${({ theme }) => theme.fontSize.xs};
`;

const InquiryButton = styled.button`
  width: 100%;
  padding: ${({ theme }) => `${theme.spacing.sm} ${theme.spacing.md}`};
  border: none;

  display: flex;
  gap: ${({ theme }) => theme.spacing.sm};
  align-items: center;

  background: none;
  color: ${({ theme }) => theme.colors.gray400};
  text-align: left;

  cursor: pointer;
  transition: background-color 0.2s;

  &:hover {
    background-color: ${({ theme }) => theme.colors.gray50};
    color: ${({ theme }) => theme.colors.primary};
  }
`;

const InquiryHeadline = styled.div`
  min-width: 0;

  display: flex;
  gap: ${({ theme }) => theme.spacing.xs};
  align-items: center;
`;

const StatusBadge = styled.span<{ $color: string }>`
  padding: 0 ${({ theme }) => theme.spacing.xs};
  border: 1px solid ${({ $color }) => $color};
  border-radius: ${({ theme }) => theme.borderRadius.full};

  flex-shrink: 0;

  color: ${({ $color }) => $color};
  font-size: ${({ theme }) => theme.fontSize.xs};
`;

const ArticleRow = styled.li`
  padding: ${({ theme }) => `${theme.spacing.sm} ${theme.spacing.md}`};

  display: flex;
  gap: ${({ theme }) => theme.spacing.xs};
  flex-direction: column;
`;

const ArticleSource = styled.div`
  display: flex;
  gap: ${({ theme }) => theme.spacing.sm};
  align-items: center;
  justify-content: space-between;
`;

// 어느 뉴스레터에서 온 글인지 제목보다 먼저 눈에 들어오게 색을 입힌다.
const NewsletterLabel = styled.span`
  overflow: hidden;

  color: ${({ theme }) => theme.colors.primary};
  font-weight: ${({ theme }) => theme.fontWeight.medium};
  font-size: ${({ theme }) => theme.fontSize.xs};
  white-space: nowrap;

  text-overflow: ellipsis;
`;

const ArticleTitle = styled.span`
  overflow: hidden;

  display: -webkit-box;

  color: ${({ theme }) => theme.colors.gray900};
  font-size: ${({ theme }) => theme.fontSize.sm};
  line-height: 1.4;

  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
`;

const EmptyText = styled.p`
  color: ${({ theme }) => theme.colors.gray400};
  font-size: ${({ theme }) => theme.fontSize.sm};
`;

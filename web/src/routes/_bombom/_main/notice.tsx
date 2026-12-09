import { theme } from '@bombom/shared/theme';
import { Accordion } from '@bombom/shared/ui-web';
import styled from '@emotion/styled';
import { useQuery } from '@tanstack/react-query';
import { createFileRoute } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { queries } from '@/apis/queries';
import Badge from '@/components/Badge/Badge';
import { useLocale } from '@/libs/i18n/useLocale';
import EmptyNoticeCard from '@/pages/notice/components/EmptyNoticeCard';
import NoticeContent from '@/pages/notice/components/NoticeContent';
import MenuIcon from '#/assets/svg/menu.svg';

export const Route = createFileRoute('/_bombom/_main/notice')({
  head: () => ({
    meta: [
      {
        title: '봄봄 | 공지사항',
      },
      {
        name: 'robots',
        content: 'noindex, nofollow',
      },
    ],
  }),
  component: NoticePage,
});

function NoticePage() {
  const language = useLocale();
  const { data: notices } = useQuery(queries.notices({ language }));

  const [openNoticeId, setOpenNoticeId] = useState<number | null | undefined>(
    null,
  );

  useEffect(() => {
    if (notices?.content?.length) {
      setOpenNoticeId(notices?.content[0]?.noticeId);
    }
  }, [notices]);

  const handleToggle = (noticeId: number) => {
    setOpenNoticeId((prev) => (prev === noticeId ? null : noticeId));
  };

  return (
    <Container>
      <TitleWrapper>
        <TitleIconBox>
          <StyledMenuIcon color={theme.colors.white} />
        </TitleIconBox>
        <Title>공지사항</Title>
      </TitleWrapper>

      <ContentWrapper>
        {notices?.content?.length === 0 && <EmptyNoticeCard />}
        {notices?.content?.map((content) => {
          const isOpen = openNoticeId === content.noticeId;

          return (
            <Accordion key={content.noticeId}>
              <Accordion.Header
                isOpen={isOpen}
                onToggle={() => handleToggle(content.noticeId)}
              >
                <HeaderTextWrapper>
                  <Badge text={content.categoryName} variant="outlineDefault" />
                  <AccordionTitle>{content.title}</AccordionTitle>
                  <AccordionDescription>
                    {content.createdAt.split('T')[0]}
                  </AccordionDescription>
                </HeaderTextWrapper>
              </Accordion.Header>

              <Accordion.Content isOpen={isOpen}>
                <NoticeContent content={content.content} />
              </Accordion.Content>
            </Accordion>
          );
        })}
      </ContentWrapper>
    </Container>
  );
}

const Container = styled.div`
  width: 100%;
  max-width: 1280px;
  margin: 0 auto;

  display: flex;
  gap: 24px;
  flex-direction: column;
  align-items: flex-start;

  box-sizing: border-box;
`;

const StyledMenuIcon = styled(MenuIcon)`
  display: block;
`;

const TitleWrapper = styled.div`
  display: flex;
  gap: 8px;
  align-items: center;
  justify-content: center;
`;

const TitleIconBox = styled.div`
  width: 28px;
  height: 28px;
  padding: 6px;
  border-radius: 14px;

  display: flex;
  align-items: center;
  justify-content: center;

  background-color: ${({ theme }) => theme.colors.primaryBomBom};
`;

const Title = styled.h1`
  font: ${({ theme }) => theme.fonts.t11Bold};
`;

const ContentWrapper = styled.div`
  width: 100%;

  display: flex;
  flex-direction: column;
  align-items: flex-start;
  align-self: stretch;
`;

const HeaderTextWrapper = styled.div`
  display: flex;
  gap: 8px;
  flex-direction: column;
`;

const AccordionTitle = styled.span`
  font: ${({ theme }) => theme.fonts.t6Bold};
`;

const AccordionDescription = styled.span`
  font: ${({ theme }) => theme.fonts.t3Regular};
`;

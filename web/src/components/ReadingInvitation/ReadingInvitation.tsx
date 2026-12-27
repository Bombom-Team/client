import styled from '@emotion/styled';
import { Link } from '@tanstack/react-router';
import BookStack from '@/components/BookStack/BookStack';
import { articlesPerBook, volumeBasis } from '@/utils/readingVolume';

const ReadingInvitation = ({
  standalone = false,
}: {
  standalone?: boolean;
}) => {
  const content = (
    <Invitation>
      <h2>오늘 한 편, 같이 읽어 볼까요?</h2>
      <p>하루에 한 편씩 {articlesPerBook}일이면 책 한 권 분량이에요.</p>
      <small>{volumeBasis}</small>
      <Actions>
        <Link
          to="/storage"
          search={{
            unreadOnly: true,
            search: undefined,
            sort: undefined,
            newsletterId: undefined,
            page: undefined,
          }}
        >
          안 읽은 뉴스레터 보기 →
        </Link>
        <Link to="/">뉴스레터 둘러보기</Link>
      </Actions>
    </Invitation>
  );

  if (!standalone) return content;
  return (
    <Page>
      <Link to="/today">오늘의 뉴스레터로 돌아가기</Link>
      <BookStack />
      {content}
    </Page>
  );
};

export default ReadingInvitation;

const Invitation = styled.section`
  width: 100%;
  padding: 24px;
  border-radius: 16px;

  background: ${({ theme }) => theme.colors.primaryInfo};
  color: ${({ theme }) => theme.colors.navy};

  word-break: keep-all;

  small {
    margin-top: 6px;

    display: block;

    color: #665a50;
    font: ${({ theme }) => theme.fonts.t3Regular};
  }

  h2 {
    font: ${({ theme }) => theme.fonts.t8Bold};
  }

  p {
    margin-top: 8px;
    font: ${({ theme }) => theme.fonts.t5Regular};
  }
`;

const Actions = styled.div`
  margin-top: 20px;

  display: flex;
  gap: 12px 20px;
  flex-wrap: wrap;
  align-items: center;

  font: ${({ theme }) => theme.fonts.t5Bold};

  a:first-child {
    padding: 13px 18px;
    border-radius: 32px;

    background: #1d282a;
    color: white;
  }

  a:last-child {
    text-decoration: underline;
    text-underline-offset: 4px;
  }
`;

const Page = styled.main`
  min-height: 100svh;
  padding: 32px 16px;

  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;

  background: #faf6ec;
  text-align: center;

  > a {
    font: ${({ theme }) => theme.fonts.t5Bold};
  }

  svg {
    width: min(100%, 280px);
    max-height: 30svh;
    margin: 24px auto;

    object-fit: contain;
  }

  section {
    max-width: 460px;
    box-shadow: 0 12px 40px #51341a12;

    background: #fffdf9;
  }

  h2 {
    font: ${({ theme }) => theme.fonts.t10Bold};
  }

  p {
    max-width: 320px;
    margin: 12px auto 0;

    line-height: 1.6;
  }

  div {
    justify-content: center;
  }
`;
